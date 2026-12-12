import { Link, Redirect, useParams } from 'react-router-dom';
import ExerciseCard from '../components/ExerciseCard';
import LevelPlates from '../components/LevelPlates';
import MoveDemo from '../components/MoveDemo';
import MuscleMap from '../components/MuscleMap';
import SaveButton from '../components/SaveButton';
import { demoFor } from '../data/movements';
import { GROUPS, isGroup } from '../data/muscleGroups';
import { findExercise, label, similarExercises } from '../lib/exercises';
import NotFoundPage from './NotFoundPage';

export default function ExercisePage() {
  const { id } = useParams();
  const exercise = findExercise(id);

  // /exercises/chest was an address in an earlier version.
  if (isGroup(id)) return <Redirect to={`/exercises?group=${id}`} />;
  if (!exercise) return <NotFoundPage />;

  const { name, group, primary, secondary, equipment, level, category, steps } = exercise;
  const similar = similarExercises(exercise);
  const groupName = GROUPS.find(({ slug }) => slug === group).name;

  const movement = demoFor(exercise);
  const muscles = (
    <>
      <MuscleMap primary={primary} secondary={secondary} />
      <ul className="key">
        <li><span className="key__dot key__dot--primary" aria-hidden="true" /> Main: {primary.join(', ')}</li>
        {secondary.length > 0 && (
          <li><span className="key__dot key__dot--secondary" aria-hidden="true" /> Also: {secondary.join(', ')}</li>
        )}
      </ul>
    </>
  );
  const instructions = (
    <ol className="steps">
      {steps.map((step, index) => <li key={index}>{step}</li>)}
    </ol>
  );

  return (
    <div className="container page">
      <Link to={`/exercises?group=${group}`} className="text-link">{groupName} exercises</Link>
      <div className={movement ? 'detail detail--demo' : 'detail'}>
        {movement ? (
          <div className="detail__demo">
            <MoveDemo key={id} movement={movement} name={name} />
            <p className="detail__note">Shows the general movement. Start light, and stop if anything hurts.</p>
          </div>
        ) : (
          <div className="detail__art">{muscles}</div>
        )}
        <div>
          <h1>{name}</h1>
          <div className="detail__facts">
            <LevelPlates level={level} />
            <span>{label(equipment)}</span>
            <span>{label(category)}</span>
            <SaveButton collection="Exercises" id={id} name={name} />
          </div>
          {movement ? (
            <>
              <div className="detail__muscles">{muscles}</div>
              <details className="more-text">
                <summary>Read the full instructions</summary>
                {instructions}
              </details>
            </>
          ) : (
            <>
              <h2>How to do it</h2>
              {instructions}
            </>
          )}
        </div>
      </div>
      {similar.length > 0 && (
        <section className="section">
          <h2>Similar exercises</h2>
          <div className="grid grid--small">
            {similar.map((item) => <ExerciseCard key={item.id} exercise={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
