import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hasDemo } from '../data/movements';
import { label } from '../lib/exercises';
import LevelPlates from './LevelPlates';
import MuscleMap from './MuscleMap';
import SaveButton from './SaveButton';

export default function ExerciseCard({ exercise }) {
  const { id, name, primary, secondary, equipment, level } = exercise;

  return (
    <article className="card">
      <div className="card__art">
        <MuscleMap primary={primary} secondary={secondary} />
        {hasDemo(exercise) && (
          <span className="card__demo"><Play size={13} fill="currentColor" aria-hidden="true" /> Demo</span>
        )}
        <SaveButton collection="Exercises" id={id} name={name} />
      </div>
      <div className="card__body">
        <h2 className="card__title">
          <Link to={`/exercises/${id}`} className="card__link">{name}</Link>
        </h2>
        <p className="card__meta">{label(primary[0])} · {label(equipment)}</p>
        <LevelPlates level={level} />
      </div>
    </article>
  );
}
