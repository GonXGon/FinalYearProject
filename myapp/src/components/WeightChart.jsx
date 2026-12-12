import { useId, useState } from 'react';
import { parseDate } from '../lib/progress';

const WIDTH = 640;
const HEIGHT = 260;
const PAD = { top: 16, right: 20, bottom: 32, left: 44 };

function niceTicks(min, max) {
  const span = max - min;
  const step = [0.5, 1, 2, 5, 10, 20].find((size) => span / size <= 5) ?? 50;
  const ticks = [];
  for (let value = Math.ceil(min / step) * step; value <= max + 1e-9; value += step) ticks.push(value);
  return ticks;
}

const shortDate = (text) => parseDate(text).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

// One series, so no legend: the heading names it. Hover or focus a point for its value; the table
// below has every number for people who cannot see the chart.
export default function WeightChart({ checkins }) {
  const [active, setActive] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const tableId = useId();

  const weights = checkins.map(({ weightKg }) => Number(weightKg));
  const low = Math.min(...weights);
  const high = Math.max(...weights);
  const middle = (low + high) / 2;
  // At least a 4 kg window, so small changes do not look dramatic.
  const half = Math.max((high - low) / 2 + 0.5, 2);
  const [min, max] = [middle - half, middle + half];
  const times = checkins.map(({ date }) => parseDate(date).getTime());
  const [first, last] = [times[0], times[times.length - 1]];

  const x = (time) =>
    last === first ? (PAD.left + WIDTH - PAD.right) / 2 : PAD.left + ((time - first) / (last - first)) * (WIDTH - PAD.left - PAD.right);
  const y = (weight) => PAD.top + ((max - weight) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom);
  const points = checkins.map((checkin, index) => ({ ...checkin, cx: x(times[index]), cy: y(weights[index]) }));
  const line = points.map(({ cx, cy }, index) => `${index ? 'L' : 'M'}${cx.toFixed(1)} ${cy.toFixed(1)}`).join('');
  const shown = active === null ? null : points[active];
  const labelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];

  return (
    <figure className="chart">
      <svg
        className="chart__svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Weight from ${weights[0]} kg to ${weights[weights.length - 1]} kg over ${points.length} check-ins`}
        onMouseLeave={() => setActive(null)}
      >
        {niceTicks(min, max).map((tick) => (
          <g key={tick}>
            <line className="chart__grid" x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} />
            <text className="chart__axis" x={PAD.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">
              {tick}
            </text>
          </g>
        ))}
        {labelIndexes.map((index) => (
          <text key={index} className="chart__axis" x={points[index].cx} y={HEIGHT - 8} textAnchor="middle">
            {shortDate(points[index].date)}
          </text>
        ))}
        {shown && <line className="chart__cross" x1={shown.cx} x2={shown.cx} y1={PAD.top} y2={HEIGHT - PAD.bottom} />}
        <path className="chart__line" d={line} />
        {points.map(({ id, cx, cy, date, weightKg }, index) => (
          <g key={id}>
            <circle className={index === active ? 'chart__dot chart__dot--on' : 'chart__dot'} cx={cx} cy={cy} r="5" />
            {/* A larger, invisible target that is easier to hover and can take keyboard focus. */}
            <circle
              className="chart__hit"
              cx={cx}
              cy={cy}
              r="16"
              tabIndex={0}
              aria-label={`${shortDate(date)}: ${weightKg} kg`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            />
          </g>
        ))}
      </svg>
      {shown && (
        <p
          className="chart__tip"
          style={{ left: `${(shown.cx / WIDTH) * 100}%`, top: `${(shown.cy / HEIGHT) * 100}%` }}
          aria-hidden="true"
        >
          <strong>{shown.weightKg} kg</strong>
          <span>{shortDate(shown.date)}</span>
        </p>
      )}
      <button type="button" className="text-button" aria-expanded={showTable} aria-controls={tableId} onClick={() => setShowTable(!showTable)}>
        {showTable ? 'Hide the numbers' : 'Show the numbers'}
      </button>
      <table id={tableId} className="table" hidden={!showTable}>
        <thead>
          <tr><th scope="col">Date</th><th scope="col">Weight</th></tr>
        </thead>
        <tbody>
          {points.map(({ id, date, weightKg }) => (
            <tr key={id}><td>{shortDate(date)}</td><td>{weightKg} kg</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
