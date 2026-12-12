import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cycleTime, frameFor, phaseAt, poseTimes, solveFigure } from '../lib/figure';

const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
const middle = ([a, b], [c, d]) => [(a + c) / 2, (b + d) / 2];

function Gear({ gear = [] }) {
  return gear.map(([shape, ...values], index) => {
    const [a, b, c, d] = values;
    if (shape === 'pad') return <rect key={index} className="move__pad" x={a} y={b} width={c} height={d} rx="4" />;
    if (shape === 'box') return <rect key={index} className="move__box" x={a} y={b} width={c} height={d} rx="3" />;
    if (shape === 'dot') return <circle key={index} className="move__metal" cx={a} cy={b} r="4" />;
    if (shape === 'ring') return <circle key={index} className="move__ring" cx={a} cy={b} r={c} />;
    return <path key={index} className={shape === 'line' ? 'move__padline' : 'move__post'} d={`M${a} ${b}L${c} ${d}`} />;
  });
}

function Load({ movement, figure }) {
  const { load, grip, view, one, plate = 18 } = movement;
  if (!load) return null;
  const hands = figure.sides.map(({ arm }) => arm[2]);
  const front = view === 'front';

  if (load === 'barbell') {
    if (front) {
      const [x, y] = middle(hands[0], hands[1]);
      return (
        <g>
          <path className="move__bar" d={`M${x - 92} ${y}L${x + 92} ${y}`} />
          {[-84, -76, 76, 84].map((offset) => (
            <rect key={offset} className="move__plate" x={x + offset - 3} y={y - 17} width="6" height="34" rx="2" />
          ))}
        </g>
      );
    }
    const centre = { back: figure.at([-9, 3]), rack: figure.at([10, 3]), hips: [figure.hip[0] - 4, figure.hip[1] - 15] }[grip] ?? hands[0];
    return (
      <g>
        <circle className="move__disc" cx={centre[0]} cy={centre[1]} r={plate} />
        <circle className="move__metal" cx={centre[0]} cy={centre[1]} r="4" />
      </g>
    );
  }

  return (one ? hands.slice(0, 1) : hands).map(([x, y], index) => {
    if (load === 'kettlebell') {
      return (
        <g key={index}>
          <path className="move__handle" d={`M${x - 5} ${y + 8}Q${x - 6} ${y - 1} ${x} ${y - 1}T${x + 5} ${y + 8}`} />
          <circle className="move__plate" cx={x} cy={y + 14} r="9" />
        </g>
      );
    }
    if (load === 'plate') return <circle key={index} className="move__disc" cx={x} cy={y} r="17" />;
    if (front) {
      return (
        <g key={index}>
          <path className="move__handle" d={`M${x - 9} ${y}L${x + 9} ${y}`} />
          <rect className="move__plate" x={x - 13} y={y - 7} width="7" height="14" rx="2" />
          <rect className="move__plate" x={x + 6} y={y - 7} width="7" height="14" rx="2" />
        </g>
      );
    }
    return <circle key={index} className="move__plate" cx={x} cy={y} r="7.5" />;
  });
}

function Attachments({ movement, figure }) {
  const { attach, cable, ankleCable, bar, view } = movement;
  const [near, far] = figure.sides;
  const hands = [near.arm[2], far.arm[2]];
  const parts = [];

  if (cable) {
    if (bar) {
      const [x, y] = middle(hands[0], hands[1]);
      parts.push(<path key="bar" className="move__bar" d={path([[hands[0][0] - 8, y], [hands[1][0] + 8, y]])} />);
      parts.push(<path key="cable" className="move__cable" d={path([cable[0], [x, y]])} />);
    } else {
      cable.forEach((pulley, index) =>
        parts.push(<path key={`cable${index}`} className="move__cable" d={path([pulley, hands[index]])} />)
      );
    }
    cable.forEach(([x, y], index) => parts.push(<circle key={`pulley${index}`} className="move__metal" cx={x} cy={y} r="6" />));
  }
  if (ankleCable) {
    parts.push(<path key="ankle" className="move__cable" d={path([ankleCable, near.leg[2]])} />);
    parts.push(<circle key="ankle-pulley" className="move__metal" cx={ankleCable[0]} cy={ankleCable[1]} r="6" />);
  }
  if (attach) {
    const { to, shape, from, offset = [9, -3] } = attach;
    const [x, y] = { hand: near.arm[2], foot: near.leg[2], ankle: near.leg[2], knee: near.leg[1] }[to];
    if (shape === 'lever') parts.push(<path key="lever" className="move__post" d={path([from, [x + 2, y + 14], [x, y - 8]])} />);
    if (shape === 'grip') {
      hands.forEach(([hx, hy], index) => parts.push(<path key={`grip${index}`} className="move__post" d={path([[hx, hy - 14], [hx, hy + 14]])} />));
    }
    if (shape === 'sled') parts.push(<path key="sled" className="move__padline" d={path([[x - 16, y - 26], [x + 22, y + 12]])} />);
    if (shape === 'roller') {
      const [dx, dy] = to === 'knee' ? [0, -12] : offset;
      parts.push(<circle key="roller" className="move__roller" cx={x + dx} cy={y + dy} r="7" />);
    }
  }
  return <g data-view={view}>{parts}</g>;
}

function Figure({ movement, figure }) {
  const { view, active } = movement;
  const front = view === 'front';
  const { hip, neck, head, sides } = figure;
  const [near, far] = sides;
  const tone = (part, isFar) => `move__${part}${active === part ? ' move--active' : ''}${isFar ? ' move--far' : ''}`;
  const torsoActive = ['chest', 'back', 'abs'].includes(active);

  const leg = ({ leg: points, toe }, isFar, key) => (
    <g key={key}>
      <path className={tone('thigh', isFar)} d={path(points.slice(0, 2))} />
      <path className={tone('shin', isFar)} d={path(points.slice(1))} />
      <path className={`move__foot${isFar ? ' move--far' : ''}`} d={path([points[2], toe])} />
    </g>
  );
  const arm = ({ arm: points }, isFar, key) => (
    <g key={key}>
      {!isFar && <path className="move__outline" d={path(points)} />}
      <path className={tone('upperArm', isFar)} d={path(points.slice(0, 2))} />
      <path className={tone('forearm', isFar)} d={path(points.slice(1))} />
      <circle className={`move__joint${isFar ? ' move--far' : ''}`} cx={points[2][0]} cy={points[2][1]} r="5" />
      {active === 'shoulder' && <circle className="move__dot move--active" cx={points[0][0]} cy={points[0][1]} r="9" />}
    </g>
  );
  const shoulders = sides.map(({ arm: points }) => points[0]);
  const hips = sides.map(({ leg: points }) => points[0]);

  return (
    <g>
      {!front && arm(far, true, 'far-arm')}
      {!front && leg(far, true, 'far-leg')}
      {front && sides.map((side, index) => leg(side, false, `leg${index}`))}
      {!front && leg(near, false, 'near-leg')}
      <path className="move__neck" d={path([neck, head])} />
      <circle className="move__head" cx={head[0]} cy={head[1]} r="11.5" />
      {front ? (
        <path
          className={`move__trunk${torsoActive || active === 'abs' ? ' move--active-fill' : ''}`}
          d={`${path([shoulders[0], shoulders[1], hips[1], hips[0]])}Z`}
        />
      ) : (
        <path className={`move__torso${torsoActive ? ' move--active' : ''}`} d={path([hip, neck])} />
      )}
      {active === 'hip' && <circle className="move__dot move--active" cx={hip[0]} cy={hip[1]} r="13" />}
      {front ? sides.map((side, index) => arm(side, false, `arm${index}`)) : arm(near, false, 'near-arm')}
    </g>
  );
}

// One frame. Exported so tests and previews can draw a movement at a fixed time.
export function MoveFrame({ movement, time, label }) {
  const figure = solveFigure(movement, time);
  const [left, , width] = frameFor(movement);
  // A bar held at arm's length belongs in front; one on the back belongs behind.
  const behind = movement.grip === 'back';

  return (
    <svg className="move" viewBox={frameFor(movement).join(' ')} role="img" aria-label={label}>
      <path className="move__floor" d={`M${left} 182L${left + width} 182`} />
      <Gear gear={movement.gear} />
      {behind && <Load movement={movement} figure={figure} />}
      <Attachments movement={movement} figure={figure} />
      <Figure movement={movement} figure={figure} />
      {!behind && <Load movement={movement} figure={figure} />}
    </svg>
  );
}

const SPEEDS = [
  { value: 0.5, label: 'Slow' },
  { value: 1, label: 'Normal' },
];

export default function MoveDemo({ movement, name }) {
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, []);
  const [playing, setPlaying] = useState(!reduced);
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);
  const last = useRef(null);

  useEffect(() => {
    if (!playing) return undefined;
    let request;
    last.current = null;
    const tick = (now) => {
      // A background tab can pause for a long time; never jump more than a frame or two.
      const passed = last.current === null ? 0 : Math.min(now - last.current, 50);
      last.current = now;
      setTime((current) => (current + passed * speed) % cycleTime(movement));
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, speed, movement]);

  const { from } = phaseAt(movement, time);
  const { caption } = movement.poses[from];
  const starts = poseTimes(movement);
  const captions = movement.poses.map((pose) => pose.caption);
  const steps = captions.every((text) => text === captions[0]) ? [] : captions;

  return (
    <div className="demo">
      <MoveFrame movement={movement} time={time} label={`${name}, animated demonstration: ${[...new Set(captions)].join('; ')}`} />
      {steps.length === 0 && <p className="demo__caption">{caption}</p>}
      {steps.length > 0 && (
        <ol className="demo__steps">
          {steps.map((text, index) => (
            <li key={index}>
              <button
                type="button"
                className={index === from ? 'demo__step demo__step--on' : 'demo__step'}
                aria-current={index === from ? 'step' : undefined}
                onClick={() => {
                  setPlaying(false);
                  setTime(starts[index]);
                }}
              >
                {text}
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="demo__controls">
        <button type="button" className="btn btn--small btn--ghost" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <div className="demo__speeds" role="group" aria-label="Speed">
          {SPEEDS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={speed === value ? 'demo__speed demo__speed--on' : 'demo__speed'}
              aria-pressed={speed === value}
              onClick={() => setSpeed(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
