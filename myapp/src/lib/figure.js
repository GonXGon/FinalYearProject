// A jointed figure. A movement is a list of poses; solveFigure() blends between them and works out
// where every joint goes. Angles are in degrees: 0 points down, 90 forward (right), 180 up.
//
// Pose fields (side view faces right; front view faces the viewer):
//   hip [x, y], torso (lean from upright), shrug (raises the shoulders)
//   hand [x, y] or handT [forward, up] from the shoulder along the torso, or arm [upper, forearm] angles
//   foot [x, y] (ankle) or leg [thigh, shin] angles; toe angle, or toePin [x, y]
//   hand2, handT2, arm2, foot2, leg2: the other side, when it differs
// Movement fields: view, poses, elbow / knee (which way they bend: 1 or -1), elbow2, knee2

export const SIZE = { thigh: 40, shin: 40, torso: 52, upperArm: 29, forearm: 27, foot: 14 };
const SHOULDER = 20;
const HIP = 9;
const DEFAULT_TIME = 1100;

const radians = (degrees) => (degrees * Math.PI) / 180;
const along = ([x, y], degrees, length) => [x + Math.sin(radians(degrees)) * length, y + Math.cos(radians(degrees)) * length];
const mix = (a, b, t) => (Array.isArray(a) ? a.map((value, index) => mix(value, b[index], t)) : a + (b - a) * t);

// Two bones reaching for a target. Returns the middle and end joints; the end stops at full reach.
export function reach(start, target, first, second, bend) {
  const dx = target[0] - start[0];
  const dy = target[1] - start[1];
  const distance = Math.hypot(dx, dy) || 0.001;
  const length = Math.min(Math.max(distance, Math.abs(first - second) + 0.5), first + second - 0.05);
  const ux = dx / distance;
  const uy = dy / distance;
  const a = (first * first - second * second + length * length) / (2 * length);
  const h = Math.sqrt(Math.max(0, first * first - a * a)) * bend;
  return [
    [start[0] + ux * a + uy * h, start[1] + uy * a - ux * h],
    [start[0] + ux * length, start[1] + uy * length],
  ];
}

export function cycleTime(movement) {
  return movement.poses.reduce((total, { time = DEFAULT_TIME, hold = 250 }) => total + time + hold, 0);
}

// Where in the cycle a time falls: the pose we are leaving, the one we are heading to, and how far.
export function phaseAt(movement, milliseconds) {
  const { poses, linear } = movement;
  let rest = ((milliseconds % cycleTime(movement)) + cycleTime(movement)) % cycleTime(movement);
  for (let index = 0; index < poses.length; index += 1) {
    const { time = DEFAULT_TIME, hold = 250 } = poses[index];
    const next = (index + 1) % poses.length;
    if (rest < hold) return { from: index, to: next, t: 0 };
    rest -= hold;
    if (rest < time) {
      const t = rest / time;
      return { from: index, to: next, t: linear ? t : (1 - Math.cos(Math.PI * t)) / 2 };
    }
    rest -= time;
  }
  return { from: 0, to: 1 % poses.length, t: 0 };
}

function blend(a, b, t) {
  const pose = {};
  Object.keys(a).forEach((key) => {
    if (key === 'time' || key === 'hold' || key === 'caption') return;
    pose[key] = b[key] === undefined ? a[key] : mix(a[key], b[key], t);
  });
  return pose;
}

function limb({ origin, angles, target, lengths, bend, mirror }) {
  if (angles) {
    const middle = along(origin, angles[0] * mirror, lengths[0]);
    return [origin, middle, along(middle, angles[1] * mirror, lengths[1])];
  }
  return [origin, ...reach(origin, target, lengths[0], lengths[1], bend * mirror)];
}

export function solvePose(movement, pose) {
  const front = movement.view === 'front';
  const { elbow = 1, knee = front ? -1 : 1 } = movement;
  const { elbow2 = elbow, knee2 = knee } = movement;
  const { hip, torso = 0, shrug = 0 } = pose;
  const up = 180 - torso;
  const neck = along(hip, up, SIZE.torso);
  const head = along(neck, up, 20);
  // Unit vectors along and across the torso.
  const upward = [Math.sin(radians(up)), Math.cos(radians(up))];
  const forward = [-upward[1], upward[0]];
  const offset = (base, [f, u]) => [base[0] + forward[0] * f + upward[0] * u, base[1] + forward[1] * f + upward[1] * u];

  const side = (number) => {
    // In the front view side 1 is on the left of the picture and opens outwards to the left.
    const mirror = front && number === 1 ? -1 : 1;
    const pick = (name) => (number === 2 && pose[`${name}2`] !== undefined ? pose[`${name}2`] : pose[name]);
    const mirrored = (name, value) =>
      front && number === 2 && value && pose[`${name}2`] === undefined ? [240 - value[0], value[1]] : value;

    const shoulder = front ? offset(neck, [mirror * SHOULDER, shrug]) : offset(neck, [0, shrug]);
    const hipJoint = front ? [hip[0] + mirror * HIP, hip[1]] : hip;
    const handT = pick('handT');
    const ownArm = number === 2 && (pose.hand2 || pose.handT2 || pose.arm2);
    const arm = limb({
      origin: shoulder,
      angles: ownArm ? pose.arm2 : pose.arm,
      target: handT ? offset(shoulder, [handT[0] * (front ? mirror : 1), handT[1]]) : mirrored('hand', pick('hand')),
      lengths: [SIZE.upperArm, SIZE.forearm],
      bend: number === 2 ? elbow2 : elbow,
      mirror,
    });
    const ownLeg = number === 2 && (pose.foot2 || pose.leg2);
    const leg = limb({
      origin: hipJoint,
      angles: ownLeg ? pose.leg2 : pose.leg,
      target: mirrored('foot', pick('foot')),
      lengths: [movement.thigh ?? SIZE.thigh, SIZE.shin],
      bend: number === 2 ? knee2 : knee,
      mirror,
    });
    const toePin = pick('toePin');
    const toe = toePin ?? along(leg[2], (pick('toe') ?? (front ? 50 : 90)) * mirror, front ? 8 : SIZE.foot);
    return { arm, leg, toe };
  };

  return { hip, neck, head, upward, forward, sides: [side(1), side(2)], at: (point) => offset(neck, point) };
}

export function solveFigure(movement, milliseconds) {
  const { from, to, t } = phaseAt(movement, milliseconds);
  return solvePose(movement, blend(movement.poses[from], movement.poses[to], t));
}

// Start of each pose within the cycle, for stepping through a movement.
export function poseTimes(movement) {
  let start = 0;
  return movement.poses.map(({ time = DEFAULT_TIME, hold = 250 }) => {
    const current = start;
    start += time + hold;
    return current;
  });
}

const frames = new WeakMap();
const FLOOR = 188;
const RATIO = 1.15;

// The viewBox that fits the whole movement, so short movements are not drawn tiny in a tall frame.
export function frameFor(movement) {
  if (frames.has(movement.poses)) return frames.get(movement.poses);
  const xs = [];
  const ys = [];
  const add = ([x, y]) => {
    xs.push(x);
    ys.push(y);
  };
  for (let time = 0; time < cycleTime(movement); time += 60) {
    const { head, sides } = solveFigure(movement, time);
    add(head);
    sides.forEach(({ arm, leg, toe }) => [...arm, ...leg, toe].forEach(add));
  }
  (movement.gear ?? []).forEach(([shape, x, y, a, b]) => {
    add([x, y]);
    if (shape === 'pad' || shape === 'box') add([x + a, y + b]);
    else if (shape === 'line' || shape === 'post') add([a, b]);
  });
  [...(movement.cable ?? []), ...(movement.ankleCable ? [movement.ankleCable] : [])].forEach(add);
  const wideBar = movement.view === 'front' && ['barbell', 'auto'].includes(movement.load) ? 92 : 0;

  const left = Math.min(...xs, wideBar ? 120 - wideBar : Infinity) - 24;
  const right = Math.max(...xs, wideBar ? 120 + wideBar : -Infinity) + 24;
  const top = Math.min(...ys) - 24;
  const height = Math.max(FLOOR - top, (right - left) / RATIO);
  const width = Math.max(right - left, height * RATIO);
  const frame = [(left + right) / 2 - width / 2, FLOOR - height, width, height].map((value) => Math.round(value));
  frames.set(movement.poses, frame);
  return frame;
}
