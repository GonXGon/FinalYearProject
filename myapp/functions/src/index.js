import Anthropic from '@anthropic-ai/sdk';
import { initializeApp } from 'firebase-admin/app';
import { getDatabase, ServerValue } from 'firebase-admin/database';
import { HttpsError, onCall } from 'firebase-functions/https';
import { logger } from 'firebase-functions';
import { defineSecret } from 'firebase-functions/params';
import { DAILY_LIMIT, tailorWeekPlan } from '../../src/lib/aiPlan.js';
import { completeProfile } from '../../src/lib/profile.js';
import { createAsk, describeApiError } from './ask.js';

const anthropicKey = defineSecret('ANTHROPIC_API_KEY');

initializeApp();

// Counts today's AI plans per person. Stored outside users/{uid}, which the database rules let people
// write; nobody can write aiUsage except this function.
async function takeDailyAllowance(db, uid) {
  const today = new Date().toISOString().slice(0, 10);
  const { committed } = await db.ref(`aiUsage/${uid}/${today}`).transaction((count) => {
    if ((count ?? 0) >= DAILY_LIMIT) return undefined;
    return (count ?? 0) + 1;
  });
  return committed;
}

export const tailorPlan = onCall(
  { region: 'europe-west1', secrets: [anthropicKey], timeoutSeconds: 300, memory: '512MiB', maxInstances: 5 },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Please sign in first.');

    const db = getDatabase();
    // Read the profile here rather than trusting anything sent from the browser.
    const profile = completeProfile((await db.ref(`users/${uid}/profile`).get()).val());
    if (!profile) throw new HttpsError('failed-precondition', 'Set up your profile first.');
    if (!profile.aiConsent) throw new HttpsError('failed-precondition', 'Turn on AI planning in your profile first.');

    const checkins = (await db.ref(`users/${uid}/checkins`).get()).val() ?? undefined;

    if (!(await takeDailyAllowance(db, uid))) {
      throw new HttpsError('resource-exhausted', `You can tailor a plan with AI ${DAILY_LIMIT} times a day. Please try again tomorrow.`);
    }

    const client = new Anthropic({ apiKey: anthropicKey.value() });
    const ask = createAsk(client);
    let usage;
    let result;
    try {
      result = await tailorWeekPlan(profile, async (aiRequest) => {
        const answer = await ask(aiRequest);
        usage = answer.usage;
        return answer;
      }, checkins);
    } catch (error) {
      const [code, message] = describeApiError(error);
      // Log the kind of failure only: profiles hold health details.
      logger.error('AI plan request failed', { uid, status: error?.status, type: error?.constructor?.name });
      throw new HttpsError(code, message);
    }

    if (result.error) throw new HttpsError('failed-precondition', result.error);
    logger.info('AI plan made', {
      uid,
      source: result.plan.source,
      problems: result.problems,
      inputTokens: usage?.input_tokens,
      outputTokens: usage?.output_tokens,
    });

    await db.ref(`users/${uid}/plan`).set({ ...result.plan, createdAt: ServerValue.TIMESTAMP });
    return { source: result.plan.source };
  }
);
