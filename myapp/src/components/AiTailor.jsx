import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DAILY_LIMIT } from '../lib/aiPlan';
import Notice from './Notice';

// Codes the function sends with a message meant for people; anything else gets a general message.
const SHOWN_CODES = ['functions/failed-precondition', 'functions/resource-exhausted', 'functions/unauthenticated', 'functions/unavailable'];

async function callTailorPlan() {
  // Loaded only when someone asks, so other pages do not download the Functions code.
  const [{ getFunctions, httpsCallable }, { app }] = await Promise.all([import('firebase/functions'), import('../lib/firebase')]);
  const tailorPlan = httpsCallable(getFunctions(app, 'europe-west1'), 'tailorPlan', { timeout: 300000 });
  return (await tailorPlan()).data;
}

export default function AiTailor({ profile, plan }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  if (!profile.aiConsent) {
    return (
      <div className="ai-panel">
        <Sparkles aria-hidden="true" />
        <p>
          Want a plan shaped around your own notes, like exercises you enjoy or foods you avoid?{' '}
          <Link to="/profile">Turn on AI planning in your profile.</Link>
        </p>
      </div>
    );
  }

  const handleClick = async () => {
    setStatus('busy');
    setMessage('');
    try {
      const { source } = await callTailorPlan();
      setStatus('idle');
      setMessage(source === 'ai' ? '' : 'The AI’s answer did not pass our checks, so you have our standard plan.');
    } catch (error) {
      setStatus('idle');
      setMessage(SHOWN_CODES.includes(error?.code) ? error.message : 'AI planning is not available right now. Your plan has not changed.');
    }
  };

  return (
    <div className="ai-panel">
      <Sparkles aria-hidden="true" />
      <div>
        {plan?.source === 'ai' && plan.summary ? (
          <p><strong>Tailored by AI.</strong> {plan.summary}</p>
        ) : (
          <p>Let AI rework this week around your goal and notes. Our checks stay in place.</p>
        )}
        {status === 'busy' && <p role="status">Tailoring your week. This can take up to a minute.</p>}
        {message && <Notice tone="error">{message}</Notice>}
      </div>
      <button type="button" className="btn btn--dark" disabled={status === 'busy'} onClick={handleClick}>
        <Sparkles size={18} aria-hidden="true" /> {plan?.source === 'ai' ? 'Tailor again' : 'Tailor with AI'}
      </button>
      <p className="field__hint ai-panel__limit">Up to {DAILY_LIMIT} times a day.</p>
    </div>
  );
}
