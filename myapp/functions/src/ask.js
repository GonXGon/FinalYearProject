import Anthropic from '@anthropic-ai/sdk';
import { MODEL } from '../../src/lib/aiPlan.js';

// One structured request to Claude. Returns { text, stopReason, usage }.
export function createAsk(client) {
  return async ({ system, user, schema }) => {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      // If a safety classifier declines, Anthropic retries on the model it recommends for that case.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: user }],
    });
    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');
    return { text, stopReason: response.stop_reason, usage: response.usage, model: response.model };
  };
}

// Maps API failures to messages the app can show, without exposing details.
export function describeApiError(error) {
  if (error instanceof Anthropic.RateLimitError) return ['resource-exhausted', 'The AI is busy right now. Please try again in a minute.'];
  if (error instanceof Anthropic.AuthenticationError) return ['internal', 'AI planning is not set up correctly.'];
  if (error instanceof Anthropic.APIConnectionError) return ['unavailable', 'Could not reach the AI service. Please try again.'];
  if (error instanceof Anthropic.APIError) return ['unavailable', 'The AI service had a problem. Please try again.'];
  return ['internal', 'Something went wrong while tailoring your plan.'];
}
