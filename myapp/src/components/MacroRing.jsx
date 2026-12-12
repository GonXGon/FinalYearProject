// Energy from each macro: protein and carbs give 4 kcal per gram, fat gives 9.
const MACROS = [
  { key: 'protein', name: 'Protein', energy: 4 },
  { key: 'carbs', name: 'Carbs', energy: 4 },
  { key: 'fat', name: 'Fat', energy: 9 },
];
const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3;

// A dinner plate: the rim shows where the calories come from. The legend carries the same numbers as text.
export default function MacroRing({ nutrition, legend = true }) {
  const total = MACROS.reduce((sum, { key, energy }) => sum + nutrition[key] * energy, 0);
  let start = 0;
  const segments = MACROS.map((macro) => {
    const share = (nutrition[macro.key] * macro.energy) / total;
    const segment = { ...macro, share, start };
    start += share;
    return segment;
  });

  return (
    <div className="macros">
      <svg className="macros__ring" viewBox="0 0 100 100" role="img" aria-label={`${Math.round(nutrition.kcal)} calories`}>
        <circle cx="50" cy="50" r="34" className="macros__plate" />
        {segments.map(({ key, name, share, start: offset }) => (
          <circle
            key={key}
            className={`macros__segment macros__segment--${key}`}
            cx="50"
            cy="50"
            r={RADIUS}
            strokeDasharray={`${Math.max(0, share * CIRCUMFERENCE - GAP)} ${CIRCUMFERENCE}`}
            transform={`rotate(${offset * 360 - 90} 50 50)`}
          >
            <title>{`${name}: ${Math.round(nutrition[key])} g, ${Math.round(share * 100)}% of calories`}</title>
          </circle>
        ))}
        <text x="50" y="52" className="macros__kcal">{Math.round(nutrition.kcal)}</text>
        <text x="50" y="65" className="macros__unit">kcal</text>
      </svg>
      {legend && (
        <ul className="macros__legend">
          {MACROS.map(({ key, name }) => (
            <li key={key}>
              <span className={`macros__key macros__key--${key}`} aria-hidden="true" />
              {name} <strong>{Math.round(nutrition[key])} g</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
