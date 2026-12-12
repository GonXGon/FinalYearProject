import { label, LEVELS } from '../lib/exercises';

// One, two or three loaded plates.
export default function LevelPlates({ level }) {
  const count = LEVELS.indexOf(level) + 1;

  return (
    <span className="level">
      <span className="level__plates" aria-hidden="true">
        {LEVELS.map((name, index) => <span key={name} className={index < count ? 'level__plate level__plate--on' : 'level__plate'} />)}
      </span>
      {label(level)}
    </span>
  );
}
