import EXERCISES from '../data/exercises.json';
import { demoFor, hasDemo, MOVEMENTS } from '../data/movements';
import { cycleTime, poseTimes, reach, SIZE, solveFigure } from '../lib/figure';

const distance = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const all = Object.entries(MOVEMENTS);

test('demos only name exercises that exist, once each', () => {
  const names = all.flatMap(([, movement]) => movement.names);
  const known = new Set(EXERCISES.map(({ name }) => name));
  expect(names.filter((name) => !known.has(name))).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
  expect(EXERCISES.filter(hasDemo)).toHaveLength(names.length);
});

test('every exercise with a demo gets the equipment it uses', () => {
  const loads = { barbell: 'barbell', dumbbell: 'dumbbell', kettlebells: 'kettlebell', 'e-z curl bar': 'barbell' };
  EXERCISES.filter(hasDemo).forEach((exercise) => {
    const load = demoFor(exercise).load ?? null;
    const expected = loads[exercise.equipment] ?? (exercise.equipment === 'body only' ? null : load);
    expect([exercise.name, load]).toEqual([exercise.name, expected]);
  });
});

test.each(all)('%s: limbs keep their length and stay in the picture', (id, movement) => {
  for (let time = 0; time < cycleTime(movement); time += 40) {
    const { sides, hip, neck, head } = solveFigure(movement, time);
    expect(distance(hip, neck)).toBeCloseTo(SIZE.torso, 1);
    [hip, neck, head].flat().forEach((value) => expect(Number.isFinite(value)).toBe(true));
    sides.forEach(({ arm, leg, toe }) => {
      expect(distance(arm[0], arm[1])).toBeCloseTo(SIZE.upperArm, 1);
      expect(distance(arm[1], arm[2])).toBeCloseTo(SIZE.forearm, 1);
      expect(distance(leg[0], leg[1])).toBeCloseTo(movement.thigh ?? SIZE.thigh, 1);
      expect(distance(leg[1], leg[2])).toBeCloseTo(SIZE.shin, 1);
      [...arm, ...leg, toe].forEach(([x, y]) => {
        expect(y).toBeLessThan(186);
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(240);
      });
    });
  }
});

test.each(all)('%s: hands and feet reach their targets', (id, movement) => {
  poseTimes(movement).forEach((time, index) => {
    const pose = movement.poses[index];
    const [near] = solveFigure(movement, time).sides;
    if (pose.foot) expect(distance(near.leg[2], pose.foot)).toBeLessThan(4);
    if (pose.hand) expect(distance(near.arm[2], pose.hand)).toBeLessThan(4);
  });
});

test('reach stops at full stretch', () => {
  const [, end] = reach([0, 0], [200, 0], 30, 30, 1);
  expect(end[0]).toBeCloseTo(60, 0);
});
