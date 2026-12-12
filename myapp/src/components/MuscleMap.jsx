import { MUSCLE_GROUP } from '../data/muscleGroups';

// Original artwork. Paths draw the left half of the body; the right half is mirrored.
const BODY = [
  'M50 31C46 33 40 35 33 37C27 39 24 44 24 50L28 62C30 72 32 82 33 90C31 98 30 104 30 110L50 116Z',
  'M50 24L45 24C45.5 29 44 33 40 35.5L50 38Z',
  'M27 40C21 44 18 54 17 64C16 72 15 78 14.5 82L23 84C25 76 28 66 30 56Z',
  'M14.5 82C12 92 10 102 9 110L15 112C18 104 22 94 23 84Z',
  'M9 110C6.5 115 6.5 121 9.5 124C13 124 15 118 15 112Z',
  'M30 108C27 122 28 138 31 150L45 150C48 138 49.5 126 49.6 113Z',
  'M31 150C28 162 30 176 33 190L41 190C44 178 46 164 45 150Z',
  'M33 189L28 196C28 198 42 198 42 197L41 189Z',
];

const SHOULDERS = 'M36 37C28 38 23 43 22 52C25 53 29 50 32 46C34 43 36 40 36 37Z';
const UPPER_ARM = 'M21.5 54C18.5 60 17.5 68 17.6 75C20.5 76 25 72 27 64C28 59 28 56 27 52.5Z';
const FOREARM = 'M16 83C13 90 11.5 98 11 106L14.5 107C18 99 21 91 22.2 84Z';

const FRONT = [
  ['neck', 'M49.4 26L45.6 26.5L44.6 33L49.4 35Z'],
  ['shoulders', SHOULDERS],
  ['chest', 'M49.3 39C44 37.5 39 38 36.8 40C34.5 44 31.5 48 30 52C33 58 42 60 49.3 56Z'],
  ['biceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['abdominals', 'M49.3 59C45 61.5 40 61.5 37 60C37 74 38 90 42 102L49.3 110Z'],
  ['abductors', 'M30.8 106C29.3 112 28.7 117 28.9 123L32.5 113Z'],
  ['quadriceps', 'M33 114C30 126 30 138 33 147L40 147C43.5 138 45 126 43 117L36 109Z'],
  ['adductors', 'M49 117L44.8 117.5C46 126 45.5 134 44 142C47 136 48.6 126 49 117Z'],
  ['calves', 'M32.5 154C30.8 162 31.8 172 34.3 182L38 160Z'],
];

const BACK = [
  ['neck', 'M49.4 24L46 24.5L46 28.5L49.4 27Z'],
  ['traps', 'M49.3 28L46 30C44 34 39 36 35.5 38C40 42 45 50 49.3 61Z'],
  ['shoulders', SHOULDERS],
  ['middle back', 'M49 63C46 54 42 47 37 41.5C34.5 44 33 47 32 50.5C38 51.5 44 56 49 63Z'],
  ['lats', 'M31 52.5C32 64 35 76 40 84C44 78 47 71 49 65C43 57 37 54 31 52.5Z'],
  ['lower back', 'M49.3 68C47 76 44 82 41 87C41 92 42 97 44 100L49.3 103Z'],
  ['triceps', UPPER_ARM],
  ['forearms', FOREARM],
  ['abductors', 'M32 99C30 104 29.6 108 30 112L33.5 103Z'],
  ['glutes', 'M49.3 105.5C43 101.5 36.5 101.5 32.5 105.5C31 112 32 119 38 122C44 123 48 120 49.3 115Z'],
  ['hamstrings', 'M31 122C30 132 31 140 33 148L43 148C46 140 47.5 130 48 121.5C43 126 36 126 31 122Z'],
  ['calves', 'M33 153C30.5 160 31.5 170 35 178C38 180 41 178 43 172C45 165 45 158 43.5 153C40 156 36 156 33 153Z'],
];

function Figure({ muscles, offset, tone, onSelect, active, onHover }) {
  return (
    <g transform={`translate(${offset} 0)`}>
      <ellipse className="muscle-map__body" cx="50" cy="15" rx="8.5" ry="11" />
      {['', 'translate(100 0) scale(-1 1)'].map((transform) => (
        <g key={transform} transform={transform}>
          {BODY.map((d) => <path key={d} className="muscle-map__body" d={d} />)}
          {muscles.map(([muscle, d]) => {
            const group = MUSCLE_GROUP[muscle];
            return (
              <path
                key={muscle}
                d={d}
                className={`muscle-map__muscle muscle-map__muscle--${active === group && onSelect ? 'primary' : tone(muscle)}`}
                onClick={onSelect && (() => onSelect(group))}
                onMouseEnter={onHover && (() => onHover(group))}
                onMouseLeave={onHover && (() => onHover(''))}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
}

// Static: pass primary and secondary. Interactive: pass onSelect, with active and onHover for the
// highlighted group. Always pair the interactive map with text links, which work by keyboard.
export default function MuscleMap({ primary = [], secondary = [], onSelect, active, onHover }) {
  const tone = (muscle) => {
    if (primary.includes(muscle)) return 'primary';
    return secondary.includes(muscle) ? 'secondary' : 'rest';
  };
  const description = `Muscles worked: ${primary.join(', ')}${secondary.length ? `. Also: ${secondary.join(', ')}` : ''}`;
  const shared = { tone, onSelect, active, onHover };

  return (
    <svg
      className={onSelect ? 'muscle-map muscle-map--interactive' : 'muscle-map'}
      viewBox="0 0 200 202"
      {...(onSelect ? { 'aria-hidden': true } : { role: 'img', 'aria-label': description })}
    >
      <Figure muscles={FRONT} offset={0} {...shared} />
      <Figure muscles={BACK} offset={100} {...shared} />
    </svg>
  );
}
