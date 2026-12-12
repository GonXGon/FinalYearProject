import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import Notice from '../components/Notice';
import { useSaved } from '../context/SavedContext';
import { calculateBmi } from '../lib/bmi';

function BmiResult({ result, onReset }) {
  const { saveBmi } = useSaved();
  const [status, setStatus] = useState('idle');

  const handleSave = async () => {
    setStatus('saving');
    setStatus((await saveBmi(result)) ? 'saved' : 'idle');
  };

  return (
    <div className="panel">
      <p className="bmi">{result.bmi}</p>
      <p className="bmi__label">
        {result.weightCategory}{result.obeseClass && `, ${result.obeseClass.toLowerCase()}`}
      </p>
      <p className="detail__note">BMI is a rough guide for adults. It does not separate muscle from fat.</p>
      <div className="actions">
        <button type="button" className="btn btn--red" onClick={handleSave} disabled={status !== 'idle'}>
          {status === 'saved' ? 'Saved' : 'Save result'}
        </button>
        <button type="button" className="btn btn--outline" onClick={onReset}>Calculate again</button>
      </div>
      {status === 'saved' && <p><Link to="/saved">See your saved results</Link></p>}
    </div>
  );
}

export default function BmiPage() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const bmi = calculateBmi(weight, height);
    setResult(bmi);
    setError(bmi ? '' : 'Enter your weight in kilograms and height in metres, for example 70 and 1.75.');
  };

  return (
    <div className="container page">
      <h1>BMI calculator</h1>
      {result ? (
        <BmiResult result={result} onReset={() => setResult(null)} />
      ) : (
        <form className="panel" onSubmit={handleSubmit}>
          <FormField
            label="Weight (kg)"
            type="number"
            step="any"
            inputMode="decimal"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
          <FormField
            label="Height (m)"
            type="number"
            step="any"
            inputMode="decimal"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
          />
          {error && <Notice tone="error">{error}</Notice>}
          <button type="submit" className="btn btn--red">Calculate</button>
        </form>
      )}
    </div>
  );
}
