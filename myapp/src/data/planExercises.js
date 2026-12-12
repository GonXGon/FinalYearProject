// The exercises a plan may use, best choice first within each slot.
// [name, equipment needed, joints loaded, minimum level (defaults to the exercise's own)]
export const SLOTS = {
  squat: {
    label: 'squat',
    kind: 'compound',
    options: [
      ['Barbell Squat', ['barbell'], ['knees', 'lower back', 'hips', 'shoulders']],
      ['Leg Press', ['machines'], ['knees', 'hips']],
      ['Goblet Squat', ['kettlebell'], ['knees', 'hips']],
      ['Dumbbell Squat', ['dumbbells'], ['knees', 'hips']],
      ['Bodyweight Squat', [], ['knees', 'hips']],
    ],
  },
  hinge: {
    label: 'hip hinge',
    kind: 'compound',
    options: [
      ['Romanian Deadlift', ['barbell'], ['lower back', 'hips']],
      ['Stiff-Legged Dumbbell Deadlift', ['dumbbells'], ['lower back', 'hips']],
      ['Barbell Hip Thrust', ['barbell', 'bench'], ['hips']],
      ['Lying Leg Curls', ['machines'], ['knees']],
      ['Butt Lift (Bridge)', [], ['hips']],
    ],
  },
  push: {
    label: 'chest press',
    kind: 'compound',
    options: [
      ['Barbell Bench Press - Medium Grip', ['barbell', 'bench'], ['shoulders', 'elbows or wrists']],
      ['Dumbbell Bench Press', ['dumbbells', 'bench'], ['shoulders', 'elbows or wrists']],
      ['Leverage Chest Press', ['machines'], ['shoulders', 'elbows or wrists']],
      ['Pushups', [], ['shoulders', 'elbows or wrists']],
    ],
  },
  incline: {
    label: 'incline press',
    kind: 'compound',
    options: [
      ['Incline Dumbbell Press', ['dumbbells', 'bench'], ['shoulders', 'elbows or wrists']],
      ['Barbell Incline Bench Press - Medium Grip', ['barbell', 'bench'], ['shoulders', 'elbows or wrists']],
      ['Push-Up Wide', [], ['shoulders', 'elbows or wrists']],
    ],
  },
  overhead: {
    label: 'overhead press',
    kind: 'compound',
    options: [
      ['Seated Dumbbell Press', ['dumbbells', 'bench'], ['shoulders', 'elbows or wrists']],
      ['Standing Military Press', ['barbell'], ['shoulders', 'lower back', 'elbows or wrists']],
      ['Machine Shoulder (Military) Press', ['machines'], ['shoulders', 'elbows or wrists']],
      ['Standing Dumbbell Press', ['dumbbells'], ['shoulders', 'lower back', 'elbows or wrists']],
      ['Shoulder Press - With Bands', ['bands'], ['shoulders', 'elbows or wrists']],
    ],
  },
  row: {
    label: 'row',
    kind: 'compound',
    options: [
      ['Seated Cable Rows', ['cables'], ['elbows or wrists']],
      ['One-Arm Dumbbell Row', ['dumbbells', 'bench'], ['elbows or wrists']],
      ['Bent Over Barbell Row', ['barbell'], ['lower back', 'elbows or wrists']],
      ['Bent Over Two-Dumbbell Row', ['dumbbells'], ['lower back', 'elbows or wrists']],
      ['Two-Arm Kettlebell Row', ['kettlebell'], ['lower back', 'elbows or wrists']],
      ['Band Pull Apart', ['bands'], ['shoulders']],
    ],
  },
  pulldown: {
    label: 'vertical pull',
    kind: 'compound',
    options: [
      ['Wide-Grip Lat Pulldown', ['cables'], ['shoulders', 'elbows or wrists']],
      ['Close-Grip Front Lat Pulldown', ['cables'], ['shoulders', 'elbows or wrists']],
      ['Pullups', ['pull-up bar'], ['shoulders', 'elbows or wrists'], 'intermediate'],
      ['Chin-Up', ['pull-up bar'], ['shoulders', 'elbows or wrists'], 'intermediate'],
    ],
  },
  lunge: {
    label: 'lunge',
    kind: 'compound',
    options: [
      ['Dumbbell Lunges', ['dumbbells'], ['knees', 'hips']],
      ['Split Squat with Dumbbells', ['dumbbells'], ['knees', 'hips']],
      ['Barbell Lunge', ['barbell'], ['knees', 'hips', 'shoulders']],
      ['Bodyweight Walking Lunge', [], ['knees', 'hips']],
    ],
  },
  legs: {
    label: 'extra leg work',
    kind: 'isolation',
    options: [
      ['Seated Leg Curl', ['machines'], ['knees']],
      ['Leg Extensions', ['machines'], ['knees']],
      ['Glute Kickback', [], ['hips']],
    ],
  },
  calves: {
    label: 'calf raise',
    kind: 'isolation',
    options: [
      ['Standing Calf Raises', ['machines'], []],
      ['Standing Dumbbell Calf Raise', ['dumbbells'], []],
      ['Standing Barbell Calf Raise', ['barbell'], ['lower back', 'shoulders']],
      ['Calf Raises - With Bands', ['bands'], []],
    ],
  },
  chest: {
    label: 'chest fly',
    kind: 'isolation',
    options: [
      ['Cable Crossover', ['cables'], ['shoulders']],
      ['Butterfly', ['machines'], ['shoulders']],
      ['Dumbbell Flyes', ['dumbbells', 'bench'], ['shoulders']],
    ],
  },
  raise: {
    label: 'shoulder raise',
    kind: 'isolation',
    options: [
      ['Side Lateral Raise', ['dumbbells'], ['shoulders']],
      ['Face Pull', ['cables'], ['shoulders']],
      ['Lateral Raise - With Bands', ['bands'], ['shoulders']],
    ],
  },
  biceps: {
    label: 'biceps curl',
    kind: 'isolation',
    options: [
      ['Dumbbell Bicep Curl', ['dumbbells'], ['elbows or wrists']],
      ['Standing Biceps Cable Curl', ['cables'], ['elbows or wrists']],
      ['Barbell Curl', ['barbell'], ['elbows or wrists']],
      ['Hammer Curls', ['dumbbells'], ['elbows or wrists']],
    ],
  },
  triceps: {
    label: 'triceps',
    kind: 'isolation',
    options: [
      ['Triceps Pushdown', ['cables'], ['elbows or wrists']],
      ['Standing Dumbbell Triceps Extension', ['dumbbells'], ['shoulders', 'elbows or wrists']],
      ['Bench Dips', ['bench'], ['shoulders', 'elbows or wrists']],
    ],
  },
  core: {
    label: 'core',
    kind: 'core',
    options: [
      ['Plank', [], ['shoulders', 'lower back']],
      ['Dead Bug', [], []],
      ['Cable Crunch', ['cables'], ['lower back']],
      ['Crunches', [], ['lower back']],
      ['Reverse Crunch', [], ['lower back']],
    ],
  },
};

// Each day's slots, most important first; shorter sessions drop from the end.
const FULL_A = ['Full body A', ['squat', 'push', 'row', 'hinge', 'core', 'overhead', 'calves']];
const FULL_B = ['Full body B', ['hinge', 'overhead', 'pulldown', 'lunge', 'core', 'incline', 'row']];
const FULL_C = ['Full body C', ['lunge', 'incline', 'row', 'legs', 'core', 'pulldown', 'raise']];
const UPPER_A = ['Upper body A', ['push', 'row', 'overhead', 'pulldown', 'biceps', 'triceps', 'raise']];
const UPPER_B = ['Upper body B', ['pulldown', 'incline', 'row', 'raise', 'triceps', 'biceps', 'chest']];
const LOWER_A = ['Lower body A', ['squat', 'hinge', 'lunge', 'calves', 'core', 'legs']];
const LOWER_B = ['Lower body B', ['hinge', 'squat', 'legs', 'core', 'calves', 'lunge']];
const PUSH = ['Push', ['push', 'overhead', 'incline', 'raise', 'triceps', 'chest']];
const PULL = ['Pull', ['row', 'pulldown', 'biceps', 'raise', 'core', 'hinge']];
const LEGS = ['Legs', ['squat', 'hinge', 'lunge', 'legs', 'calves', 'core']];

export const SPLITS = {
  2: [FULL_A, FULL_B],
  3: [FULL_A, FULL_B, FULL_C],
  4: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
  5: [PUSH, PULL, LEGS, UPPER_B, LOWER_B],
  6: [PUSH, PULL, LEGS, UPPER_A, LOWER_A, UPPER_B],
};

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Index of the weekday for each session, spread so muscles get time to recover.
export const SCHEDULES = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};
