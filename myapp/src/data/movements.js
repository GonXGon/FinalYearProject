// Animated demonstrations. Each movement lists the exact exercises it is right for, so an exercise
// never gets a demo that only looks similar. See lib/figure.js for the pose fields.
//
// load: what is held ('barbell', 'dumbbell', 'kettlebell'); 'auto' takes it from the exercise's equipment.
// grip: where the load sits: 'hands' (default), 'back', 'rack' (front of shoulders), 'hips'.
// cable: pulley position; cables run from it to the hands. gear: fixed equipment as drawing instructions.
// active: the body part to highlight. thigh: drawn thigh length, when it points at the viewer.

const STAND = { hip: [110, 97], foot: [112, 176] };
const FRONT = { hip: [120, 97], foot: [106, 176] };
// Sitting towards the viewer, so the thighs are foreshortened (see thigh below).
const FRONT_SEATED = { hip: [120, 130], leg: [40, 2] };
const BENCH = [['pad', 48, 128, 112, 9], ['post', 64, 137, 64, 180], ['post', 146, 137, 146, 180]];
const LYING = { hip: [140, 117], torso: -90, foot: [172, 176] };
const FLOOR_LYING = { hip: [130, 167], torso: -90, foot: [176, 174] };
const TREADMILL = [['pad', 50, 178, 140, 8], ['post', 182, 178, 192, 92], ['post', 192, 92, 172, 92]];

const squatDown = { hip: [88, 140], foot: [112, 176], torso: 38 };

export const MOVEMENTS = {
  backSquat: {
    active: 'thigh', load: 'barbell', grip: 'back', elbow: -1,
    poses: [
      { ...STAND, torso: 4, handT: [6, -2], caption: 'Sit back and down' },
      { ...squatDown, handT: [6, -2], caption: 'Drive up through your feet' },
    ],
    names: ['Barbell Full Squat', 'Barbell Squat', 'Narrow Stance Squats', 'Olympic Squat', 'Smith Machine Squat', 'Squat with Chains', 'Squat with Bands', 'Speed Squats'],
  },
  frontSquat: {
    active: 'thigh', load: 'barbell', grip: 'rack',
    poses: [
      { ...STAND, torso: 2, arm: [84, 264], caption: 'Elbows high, sit down' },
      { ...squatDown, hip: [90, 141], torso: 26, arm: [72, 252], caption: 'Drive up, chest tall' },
    ],
    names: ['Front Barbell Squat', 'Front Squat (Clean Grip)'],
  },
  gobletSquat: {
    active: 'thigh', load: 'kettlebell', elbow: -1,
    poses: [
      { ...STAND, torso: 2, handT: [16, -14], caption: 'Hold it at your chest and sit down' },
      { ...squatDown, hip: [90, 141], torso: 28, handT: [16, -14], caption: 'Drive up, chest tall' },
    ],
    names: ['Goblet Squat'],
  },
  dumbbellSquat: {
    active: 'thigh', load: 'dumbbell',
    poses: [
      { ...STAND, torso: 4, arm: [0, 0], caption: 'Sit back and down' },
      { ...squatDown, torso: 36, arm: [0, 0], caption: 'Drive up through your feet' },
    ],
    names: ['Dumbbell Squat'],
  },
  bodySquat: {
    active: 'thigh',
    poses: [
      { ...STAND, torso: 2, arm: [15, 25], caption: 'Sit back and down, arms forward' },
      { ...squatDown, torso: 34, arm: [88, 90], caption: 'Drive up through your feet' },
    ],
    names: ['Bodyweight Squat'],
  },
  boxSquat: {
    active: 'thigh', load: 'auto', grip: 'back', elbow: -1,
    gear: [['pad', 48, 152, 44, 8], ['post', 54, 160, 54, 180], ['post', 86, 160, 86, 180]],
    poses: [
      { ...STAND, torso: 4, handT: [6, -2], caption: 'Sit back to the box' },
      { ...squatDown, hip: [82, 139], torso: 40, handT: [6, -2], caption: 'Stay tight, then drive up' },
    ],
    names: ['Barbell Squat To A Bench', 'Box Squat', 'Box Squat with Bands', 'Box Squat with Chains', 'Speed Box Squat'],
  },
  jumpSquat: {
    active: 'thigh',
    poses: [
      { ...STAND, torso: 2, arm: [5, 10], toe: 90, time: 800, caption: 'Dip into a squat' },
      { ...squatDown, hip: [92, 134], torso: 34, arm: [-35, -20], toe: 90, hold: 80, time: 280, caption: 'Jump as high as you can' },
      { hip: [112, 62], torso: 0, foot: [112, 141], arm: [160, 165], toe: 25, hold: 40, time: 330, caption: 'Land softly' },
      { ...squatDown, hip: [96, 124], torso: 24, arm: [20, 30], toe: 90, hold: 60, time: 500, caption: 'Stand tall' },
    ],
    names: ['Freehand Jump Squat', 'Rocket Jump'],
  },
  lunge: {
    active: 'thigh', load: 'dumbbell',
    poses: [
      { hip: [104, 97], foot: [104, 176], foot2: [104, 176], toe2: 90, torso: 2, arm: [0, 0], time: 550, caption: 'Step forward' },
      { hip: [112, 99], foot: [138, 164], foot2: [100, 176], toe2: 70, torso: 2, arm: [0, 0], hold: 0, time: 650, caption: 'Lower until both knees bend' },
      { hip: [114, 136], foot: [148, 176], foot2: [74, 166], toe2: 40, torso: 4, arm: [0, 0], time: 650, caption: 'Push back up' },
      { hip: [112, 99], foot: [138, 164], foot2: [100, 176], toe2: 70, torso: 2, arm: [0, 0], hold: 0, time: 550, caption: 'Step back to standing' },
    ],
    names: ['Dumbbell Lunges'],
  },
  barbellLunge: {
    active: 'thigh', load: 'barbell', grip: 'back', elbow: -1, copy: 'lunge', change: { arm: undefined, handT: [6, -2] },
    names: ['Barbell Lunge'],
  },
  splitSquat: {
    active: 'thigh', load: 'auto',
    poses: [
      { hip: [112, 106], foot: [142, 176], foot2: [80, 168], toe2: 45, torso: 2, arm: [0, 0], caption: 'Lower straight down' },
      { hip: [112, 137], foot: [142, 176], foot2: [76, 166], toe2: 40, torso: 4, arm: [0, 0], caption: 'Push up through your front foot' },
    ],
    names: ['Split Squat with Dumbbells'],
  },
  stepUp: {
    active: 'thigh', load: 'dumbbell', gear: [['box', 128, 156, 56, 24]],
    poses: [
      { hip: [102, 97], foot: [102, 176], foot2: [102, 176], torso: 2, arm: [0, 0], time: 600, caption: 'Place one foot on the box' },
      { hip: [112, 99], foot: [148, 152], foot2: [104, 176], torso: 12, arm: [0, 0], time: 900, caption: 'Drive up through that foot' },
      { hip: [148, 73], foot: [148, 152], foot2: [148, 152], torso: 2, arm: [0, 0], time: 900, caption: 'Step back down with control' },
      { hip: [112, 99], foot: [148, 152], foot2: [104, 176], torso: 12, arm: [0, 0], hold: 60, time: 600, caption: 'Return to the floor' },
    ],
    names: ['Dumbbell Step Ups'],
  },
  barbellStepUp: {
    active: 'thigh', load: 'barbell', grip: 'back', elbow: -1, copy: 'stepUp', change: { arm: undefined, handT: [6, -2] },
    names: ['Barbell Step Ups'],
  },
  deadlift: {
    active: 'back', load: 'barbell', plate: 22,
    poses: [
      { hip: [90, 128], foot: [112, 176], torso: 62, hand: [122, 156], caption: 'Brace, then push the floor away' },
      { ...STAND, torso: 0, hand: [116, 102], caption: 'Lower the bar close to your legs' },
    ],
    names: ['Barbell Deadlift', 'Deadlift with Chains', 'Clean Deadlift', 'Axle Deadlift'],
  },
  romanianDeadlift: {
    active: 'thigh', load: 'auto',
    poses: [
      { ...STAND, torso: 0, hand: [117, 102], caption: 'Push your hips back, back flat' },
      { hip: [86, 104], foot: [110, 176], torso: 72, hand: [122, 141], caption: 'Drive your hips forward' },
    ],
    names: ['Romanian Deadlift', 'Stiff-Legged Barbell Deadlift', 'Stiff-Legged Dumbbell Deadlift', 'Smith Machine Stiff-Legged Deadlift'],
  },
  goodMorning: {
    active: 'thigh', load: 'barbell', grip: 'back', elbow: -1,
    poses: [
      { ...STAND, torso: 2, handT: [6, -2], caption: 'Push your hips back, back flat' },
      { hip: [84, 105], foot: [110, 176], torso: 72, handT: [6, -2], caption: 'Drive your hips forward' },
    ],
    names: ['Good Morning', 'Stiff Leg Barbell Good Morning'],
  },
  benchPress: {
    active: 'chest', load: 'auto', gear: BENCH, elbow: -1,
    poses: [
      { ...LYING, hand: [91, 62], caption: 'Lower to your chest' },
      { ...LYING, hand: [99, 104], caption: 'Press up until your arms are straight' },
    ],
    names: ['Barbell Bench Press - Medium Grip', 'Wide-Grip Barbell Bench Press', 'Bench Press - Powerlifting', 'Bench Press with Chains', 'Close-Grip Barbell Bench Press', 'Dumbbell Bench Press', 'Dumbbell Bench Press with Neutral Grip', 'Close-Grip Dumbbell Press', 'Close-Grip EZ-Bar Press', 'Smith Machine Bench Press', 'Smith Machine Close-Grip Bench Press'],
  },
  inclinePress: {
    active: 'chest', load: 'auto', elbow: -1,
    gear: [['line', 136, 146, 82, 98], ['line', 128, 147, 160, 147], ['post', 144, 147, 144, 180], ['post', 96, 112, 96, 180]],
    poses: [
      { hip: [132, 133], torso: -50, foot: [172, 176], hand: [98, 46], caption: 'Lower to your upper chest' },
      { hip: [132, 133], torso: -50, foot: [172, 176], hand: [106, 86], caption: 'Press up until your arms are straight' },
    ],
    names: ['Barbell Incline Bench Press - Medium Grip', 'Incline Dumbbell Press', 'Hammer Grip Incline DB Bench Press', 'Incline Dumbbell Bench With Palms Facing In', 'Smith Machine Incline Bench Press'],
  },
  declinePress: {
    active: 'chest', load: 'auto', elbow: -1,
    gear: [['line', 154, 109, 80, 135], ['post', 144, 113, 144, 180], ['post', 92, 132, 92, 180], ['post', 176, 112, 144, 124]],
    poses: [
      { hip: [140, 104], torso: -108, foot: [182, 134], hand: [90, 65], caption: 'Lower to your lower chest' },
      { hip: [140, 104], torso: -108, foot: [182, 134], hand: [103, 106], caption: 'Press up until your arms are straight' },
    ],
    names: ['Decline Barbell Bench Press', 'Wide-Grip Decline Barbell Bench Press', 'Decline Dumbbell Bench Press', 'Decline Smith Press', 'Smith Machine Decline Press'],
  },
  floorPress: {
    active: 'upperArm', load: 'auto', elbow: -1,
    poses: [
      { ...FLOOR_LYING, hip: [138, 167], hand: [88, 112], caption: 'Lower until your elbows touch the floor' },
      { ...FLOOR_LYING, hip: [138, 167], hand: [106, 148], caption: 'Press up until your arms are straight' },
    ],
    names: ['Floor Press', 'Floor Press with Chains', 'Dumbbell Floor Press'],
  },
  pushUp: {
    active: 'chest', elbow: -1,
    poses: [
      { hip: [102, 139.5], torso: 69, hand: [150, 176], foot: [28, 168], toe: 20, caption: 'Lower your chest, body straight' },
      { hip: [101, 162], torso: 86, hand: [150, 176], foot: [26, 168], toe: 20, caption: 'Push the floor away' },
    ],
    names: ['Pushups', 'Push-Up Wide', 'Push-Ups - Close Triceps Position', 'Pushups (Close and Wide Hand Positions)'],
  },
  inclinePushUp: {
    active: 'chest', elbow: -1, gear: [['box', 150, 142, 46, 38]],
    poses: [
      { hip: [121, 122], torso: 55, hand: [168, 140], foot: [56, 168], toe: 20, caption: 'Lower your chest, body straight' },
      { hip: [129, 136], torso: 66, hand: [168, 140], foot: [56, 168], toe: 20, caption: 'Push away from the bench' },
    ],
    names: ['Incline Push-Up', 'Incline Push-Up Medium', 'Incline Push-Up Wide', 'Incline Push-Up Close-Grip'],
  },
  raisedPushUp: {
    active: 'chest', elbow: -1, gear: [['box', 2, 146, 42, 34]],
    poses: [
      { hip: [99, 125], torso: 85, hand: [150, 176], foot: [22, 132], toe: 20, caption: 'Lower your chest, body straight' },
      { hip: [98, 148], torso: 101, hand: [150, 176], foot: [20, 132], toe: 20, caption: 'Push the floor away' },
    ],
    names: ['Decline Push-Up', 'Push-Ups With Feet Elevated'],
  },
  chestPressMachine: {
    active: 'chest', elbow: -1,
    gear: [['pad', 62, 138, 46, 9], ['line', 70, 136, 66, 70], ['post', 84, 147, 84, 180]],
    attach: { to: 'hand', shape: 'lever', from: [150, 172] },
    poses: [
      { hip: [88, 128], torso: -4, foot: [128, 174], hand: [104, 90], caption: 'Press forward' },
      { hip: [88, 128], torso: -4, foot: [128, 174], hand: [139, 84], caption: 'Return slowly' },
    ],
    names: ['Leverage Chest Press', 'Machine Bench Press'],
  },
  cableChestPress: {
    active: 'chest', elbow: -1, cable: [[14, 70]],
    poses: [
      { hip: [100, 99], torso: 6, foot: [126, 176], foot2: [84, 172], toe2: 60, hand: [120, 66], caption: 'Press forward' },
      { hip: [100, 99], torso: 8, foot: [126, 176], foot2: [84, 172], toe2: 60, hand: [161, 60], caption: 'Return slowly' },
    ],
    names: ['Standing Cable Chest Press'],
  },
  cableCrossover: {
    view: 'front', active: 'chest', elbow: 1, cable: [[12, -28], [228, -28]],
    poses: [
      { ...FRONT, hand: [50, 26], caption: 'Sweep your hands together' },
      { ...FRONT, hand: [115, 88], caption: 'Open your arms slowly' },
    ],
    names: ['Cable Crossover'],
  },
  pecDeck: {
    view: 'front', thigh: 11, active: 'chest', elbow: 1, gear: [['pad', 100, 62, 40, 74], ['pad', 92, 138, 56, 9]],
    attach: { to: 'hand', shape: 'grip' },
    poses: [
      { ...FRONT_SEATED, hand: [50, 74], caption: 'Bring your hands together' },
      { ...FRONT_SEATED, hand: [115, 84], caption: 'Open your arms slowly' },
    ],
    names: ['Butterfly'],
  },
  overheadPress: {
    view: 'front', active: 'shoulder', load: 'auto', elbow: -1,
    poses: [
      { ...FRONT, hand: [91, 36], caption: 'Press straight overhead' },
      { ...FRONT, hand: [93, -10], caption: 'Lower to your shoulders' },
    ],
    names: ['Standing Military Press', 'Standing Dumbbell Press', 'Standing Palms-In Dumbbell Press', 'Two-Arm Kettlebell Military Press'],
  },
  seatedPress: {
    view: 'front', thigh: 11, active: 'shoulder', load: 'auto', elbow: -1, gear: [['pad', 90, 138, 60, 9], ['post', 120, 147, 120, 180]],
    poses: [
      { ...FRONT_SEATED, hand: [91, 67], caption: 'Press straight overhead' },
      { ...FRONT_SEATED, hand: [93, 21], caption: 'Lower to your shoulders' },
    ],
    names: ['Barbell Shoulder Press', 'Seated Barbell Military Press', 'Dumbbell Shoulder Press', 'Seated Dumbbell Press', 'Smith Machine Overhead Shoulder Press', 'Kettlebell Seated Press'],
  },
  alternatePress: {
    view: 'front', active: 'shoulder', load: 'auto', elbow: -1,
    poses: [
      { ...FRONT, hand: [89, 36], hand2: [151, 36], hold: 100, caption: 'Press one arm' },
      { ...FRONT, hand: [93, -10], hand2: [151, 36], caption: 'Lower it' },
      { ...FRONT, hand: [89, 36], hand2: [151, 36], hold: 100, caption: 'Press the other arm' },
      { ...FRONT, hand: [89, 36], hand2: [147, -10], caption: 'Lower it' },
    ],
    names: ['Standing Alternating Dumbbell Press', 'Alternating Kettlebell Press'],
  },
  lateralRaise: {
    view: 'front', active: 'shoulder', load: 'auto',
    poses: [
      { ...FRONT, arm: [6, 4], caption: 'Raise your arms to shoulder height' },
      { ...FRONT, arm: [88, 84], caption: 'Lower slowly' },
    ],
    names: ['Side Lateral Raise'],
  },
  seatedLateralRaise: {
    view: 'front', thigh: 11, active: 'shoulder', load: 'auto', gear: [['pad', 90, 138, 60, 9], ['post', 120, 147, 120, 180]],
    poses: [
      { ...FRONT_SEATED, arm: [10, 6], caption: 'Raise your arms to shoulder height' },
      { ...FRONT_SEATED, arm: [88, 84], caption: 'Lower slowly' },
    ],
    names: ['Seated Side Lateral Raise'],
  },
  frontRaise: {
    active: 'shoulder', load: 'auto',
    poses: [
      { ...STAND, arm: [6, 8], caption: 'Raise to shoulder height' },
      { ...STAND, arm: [90, 92], caption: 'Lower slowly' },
    ],
    names: ['Front Two-Dumbbell Raise'],
  },
  plateRaise: {
    active: 'shoulder', load: 'plate', copy: 'frontRaise',
    names: ['Front Plate Raise'],
  },
  alternateFrontRaise: {
    active: 'shoulder', load: 'dumbbell',
    poses: [
      { ...STAND, arm: [6, 8], arm2: [6, 8], hold: 80, caption: 'Raise one arm' },
      { ...STAND, arm: [90, 92], arm2: [6, 8], caption: 'Lower slowly' },
      { ...STAND, arm: [6, 8], arm2: [6, 8], hold: 80, caption: 'Raise the other arm' },
      { ...STAND, arm: [6, 8], arm2: [90, 92], caption: 'Lower slowly' },
    ],
    names: ['Front Dumbbell Raise'],
  },
  uprightRow: {
    view: 'front', active: 'shoulder', load: 'auto', elbow: 1,
    poses: [
      { ...FRONT, hand: [110, 98], caption: 'Lead with your elbows' },
      { ...FRONT, hand: [111, 58], caption: 'Lower slowly' },
    ],
    names: ['Upright Barbell Row', 'Standing Dumbbell Upright Row', 'Smith Machine Upright Row'],
  },
  shrug: {
    view: 'front', active: 'shoulder', load: 'auto',
    poses: [
      { ...FRONT, arm: [3, 2], shrug: -2, caption: 'Lift your shoulders to your ears' },
      { ...FRONT, arm: [3, 2], shrug: 8, caption: 'Lower slowly' },
    ],
    names: ['Barbell Shrug', 'Dumbbell Shrug'],
  },
  sideBend: {
    view: 'front', active: 'abs', load: 'auto', one: true,
    poses: [
      { ...FRONT, torso: 0, arm: [4, 2], caption: 'Bend to the side' },
      { ...FRONT, torso: -24, arm: [2, 0], caption: 'Come back upright' },
    ],
    names: ['Dumbbell Side Bend'],
  },
  curl: {
    active: 'upperArm', load: 'auto',
    poses: [
      { ...STAND, arm: [0, 6], caption: 'Curl up, elbows still' },
      { ...STAND, arm: [8, 142], caption: 'Lower slowly' },
    ],
    names: ['Barbell Curl', 'Close-Grip Standing Barbell Curl', 'Wide-Grip Standing Barbell Curl', 'EZ-Bar Curl', 'Close-Grip EZ Bar Curl', 'Dumbbell Bicep Curl', 'Hammer Curls', 'Reverse Barbell Curl', 'Standing Dumbbell Reverse Curl'],
  },
  alternateCurl: {
    active: 'upperArm', load: 'dumbbell',
    poses: [
      { ...STAND, arm: [0, 6], arm2: [0, 6], hold: 80, caption: 'Curl one arm' },
      { ...STAND, arm: [8, 142], arm2: [0, 6], caption: 'Lower slowly' },
      { ...STAND, arm: [0, 6], arm2: [0, 6], hold: 80, caption: 'Curl the other arm' },
      { ...STAND, arm: [0, 6], arm2: [8, 142], caption: 'Lower slowly' },
    ],
    names: ['Dumbbell Alternate Bicep Curl', 'Alternate Hammer Curl'],
  },
  seatedCurl: {
    active: 'upperArm', load: 'dumbbell', gear: [['pad', 66, 138, 46, 9], ['post', 88, 147, 88, 180]],
    poses: [
      { hip: [92, 128], torso: 0, foot: [130, 174], arm: [0, 6], caption: 'Curl up, elbows still' },
      { hip: [92, 128], torso: 0, foot: [130, 174], arm: [8, 142], caption: 'Lower slowly' },
    ],
    names: ['Seated Dumbbell Curl'],
  },
  inclineCurl: {
    active: 'upperArm', load: 'dumbbell',
    gear: [['line', 136, 146, 82, 98], ['line', 128, 147, 160, 147], ['post', 144, 147, 144, 180], ['post', 96, 112, 96, 180]],
    poses: [
      { hip: [132, 133], torso: -50, foot: [172, 176], arm: [0, 6], caption: 'Curl up, elbows still' },
      { hip: [132, 133], torso: -50, foot: [172, 176], arm: [4, 140], caption: 'Lower slowly' },
    ],
    names: ['Incline Dumbbell Curl', 'Incline Hammer Curls'],
  },
  preacherCurl: {
    active: 'upperArm', load: 'auto',
    gear: [['pad', 50, 138, 46, 9], ['post', 74, 147, 74, 180], ['line', 98, 80, 132, 118], ['post', 116, 104, 116, 180]],
    poses: [
      { hip: [82, 128], torso: 18, foot: [118, 174], arm: [48, 52], caption: 'Curl up, arms on the pad' },
      { hip: [82, 128], torso: 18, foot: [118, 174], arm: [48, 158], caption: 'Lower slowly' },
    ],
    names: ['Preacher Curl', 'Two-Arm Dumbbell Preacher Curl', 'Machine Preacher Curls', 'Preacher Hammer Dumbbell Curl'],
  },
  cableCurl: {
    active: 'upperArm', cable: [[196, 172]], copy: 'curl', load: null,
    names: ['Standing Biceps Cable Curl', 'Cable Hammer Curls - Rope Attachment', 'Reverse Cable Curl'],
  },
  pushdown: {
    active: 'upperArm', cable: [[152, -30]],
    poses: [
      { ...STAND, torso: 8, arm: [2, 118], caption: 'Push down, elbows still' },
      { ...STAND, torso: 8, arm: [-2, 8], caption: 'Return slowly' },
    ],
    names: ['Triceps Pushdown', 'Triceps Pushdown - Rope Attachment', 'Triceps Pushdown - V-Bar Attachment', 'Reverse Grip Triceps Pushdown'],
  },
  overheadExtension: {
    active: 'upperArm', load: 'auto',
    poses: [
      { ...STAND, arm: [172, 178], caption: 'Lower behind your head' },
      { ...STAND, arm: [172, 322], caption: 'Straighten your arms' },
    ],
    names: ['Standing Overhead Barbell Triceps Extension', 'Standing Dumbbell Triceps Extension'],
  },
  skullCrusher: {
    active: 'upperArm', load: 'auto', gear: BENCH,
    poses: [
      { ...LYING, arm: [182, 182], caption: 'Bend only at the elbows' },
      { ...LYING, arm: [188, 296], caption: 'Straighten your arms' },
    ],
    names: ['EZ-Bar Skullcrusher', 'Lying Triceps Press', 'Lying Dumbbell Tricep Extension'],
  },
  kickback: {
    active: 'upperArm', load: 'dumbbell',
    poses: [
      { hip: [90, 105], torso: 70, foot: [106, 176], arm: [-74, 6], caption: 'Straighten your arms back' },
      { hip: [90, 105], torso: 70, foot: [106, 176], arm: [-74, -72], caption: 'Bend your elbows slowly' },
    ],
    names: ['Standing Bent-Over Two-Arm Dumbbell Triceps Extension', 'Tricep Dumbbell Kickback'],
  },
  dip: {
    active: 'upperArm', elbow: -1, gear: [['post', 76, 94, 152, 94], ['post', 84, 94, 84, 180], ['post', 146, 94, 146, 180]],
    poses: [
      { hip: [108, 91], torso: 4, hand: [112, 93], leg: [12, -62], toe: -20, caption: 'Lower until your elbows bend to 90°' },
      { hip: [100, 120], torso: 22, hand: [112, 93], leg: [20, -80], toe: -80, caption: 'Push up to straight arms' },
    ],
    names: ['Dips - Triceps Version', 'Dips - Chest Version', 'Parallel Bar Dip'],
  },
  benchDip: {
    active: 'upperArm', elbow: -1, gear: [['box', 58, 132, 42, 48]],
    poses: [
      { hip: [114, 127], torso: -14, hand: [96, 130], foot: [180, 170], toe: 150, caption: 'Lower, back close to the bench' },
      { hip: [113, 153], torso: -14, hand: [96, 130], foot: [180, 170], toe: 150, caption: 'Push up to straight arms' },
    ],
    names: ['Bench Dips'],
  },
  bentRow: {
    active: 'back', load: 'auto', elbow: -1,
    poses: [
      { hip: [86, 107], torso: 62, foot: [108, 176], hand: [132, 138], caption: 'Pull to your stomach' },
      { hip: [86, 107], torso: 62, foot: [108, 176], hand: [114, 106], caption: 'Lower slowly' },
    ],
    names: ['Bent Over Barbell Row', 'Reverse Grip Bent-Over Rows', 'Bent Over Two-Dumbbell Row', 'Bent Over Two-Dumbbell Row With Palms In', 'Two-Arm Kettlebell Row', 'Smith Machine Bent Over Row'],
  },
  oneArmRow: {
    active: 'back', load: 'auto', one: true, elbow: -1, elbow2: 1, gear: [['pad', 132, 138, 74, 9], ['post', 146, 147, 146, 180], ['post', 194, 147, 194, 180]],
    poses: [
      { hip: [88, 108], torso: 66, foot: [104, 176], hand: [134, 140], hand2: [152, 134], caption: 'Pull your elbow back' },
      { hip: [88, 108], torso: 66, foot: [104, 176], hand: [112, 110], hand2: [152, 134], caption: 'Lower slowly' },
    ],
    names: ['One-Arm Dumbbell Row', 'One-Arm Kettlebell Row'],
  },
  cableRow: {
    active: 'back', elbow: -1, cable: [[222, 112]],
    gear: [['pad', 56, 142, 70, 9], ['post', 70, 151, 70, 180], ['post', 116, 151, 116, 180], ['line', 176, 132, 170, 172]],
    poses: [
      { hip: [88, 133], torso: 14, foot: [160, 154], toe: 160, hand: [154, 100], caption: 'Pull to your stomach' },
      { hip: [88, 133], torso: -4, foot: [160, 154], toe: 160, hand: [108, 106], caption: 'Return slowly' },
    ],
    names: ['Seated Cable Rows'],
  },
  pulldown: {
    view: 'front', thigh: 11, active: 'back', elbow: -1, cable: [[120, -36]], bar: true,
    gear: [['pad', 90, 138, 60, 9], ['post', 120, 147, 120, 180]],
    poses: [
      { ...FRONT_SEATED, hand: [74, 28], caption: 'Pull to your upper chest' },
      { ...FRONT_SEATED, hand: [72, 80], caption: 'Return slowly' },
    ],
    names: ['Wide-Grip Lat Pulldown', 'Full Range-Of-Motion Lat Pulldown'],
  },
  closePulldown: {
    view: 'front', thigh: 11, active: 'back', elbow: 1, cable: [[120, -36]], bar: true,
    gear: [['pad', 90, 138, 60, 9], ['post', 120, 147, 120, 180]],
    poses: [
      { ...FRONT_SEATED, hand: [106, 22], caption: 'Pull to your upper chest' },
      { ...FRONT_SEATED, hand: [106, 80], caption: 'Return slowly' },
    ],
    names: ['Close-Grip Front Lat Pulldown', 'Underhand Cable Pulldowns', 'V-Bar Pulldown'],
  },
  straightArmPulldown: {
    active: 'back', cable: [[206, -20]],
    poses: [
      { hip: [100, 98], torso: 22, foot: [110, 176], arm: [122, 118], caption: 'Sweep down with straight arms' },
      { hip: [100, 98], torso: 18, foot: [110, 176], arm: [6, 8], caption: 'Return slowly' },
    ],
    names: ['Straight-Arm Pulldown', 'Rope Straight-Arm Pulldown'],
  },
  pullUp: {
    view: 'front', active: 'back', elbow: -1, gear: [['post', 40, -16, 200, -16]],
    poses: [
      { hip: [120, 91], hand: [82, -16], leg: [3, 0], toe: 10, caption: 'Pull until your chin is over the bar' },
      { hip: [120, 50], hand: [82, -16], leg: [3, 0], toe: 10, caption: 'Lower to straight arms' },
    ],
    names: ['Pullups', 'Weighted Pull Ups'],
  },
  chinUp: {
    view: 'front', active: 'back', elbow: -1, gear: [['post', 40, -16, 200, -16]],
    poses: [
      { hip: [120, 91], hand: [102, -16], leg: [3, 0], toe: 10, caption: 'Pull until your chin is over the bar' },
      { hip: [120, 50], hand: [102, -16], leg: [3, 0], toe: 10, caption: 'Lower to straight arms' },
    ],
    names: ['Chin-Up'],
  },
  pullover: {
    active: 'chest', load: 'dumbbell', gear: BENCH,
    poses: [
      { ...LYING, arm: [180, 184], caption: 'Lower behind your head' },
      { ...LYING, arm: [258, 262], caption: 'Pull back over your chest' },
    ],
    names: ['Straight-Arm Dumbbell Pullover', 'Bent-Arm Dumbbell Pullover'],
  },
  facePull: {
    active: 'shoulder', elbow: -1, cable: [[222, 34]],
    poses: [
      { hip: [104, 98], torso: -2, foot: [110, 176], hand: [157, 42], caption: 'Pull towards your face' },
      { hip: [104, 98], torso: -4, foot: [110, 176], hand: [116, 30], caption: 'Return slowly' },
    ],
    names: ['Face Pull'],
  },
  crunch: {
    active: 'abs', elbow: -1,
    poses: [
      { ...FLOOR_LYING, handT: [6, 18], caption: 'Curl your shoulders off the floor' },
      { ...FLOOR_LYING, torso: -66, handT: [6, 18], caption: 'Lower slowly' },
    ],
    names: ['Crunches'],
  },
  sitUp: {
    active: 'abs', elbow: -1,
    poses: [
      { ...FLOOR_LYING, handT: [6, 18], caption: 'Sit all the way up' },
      { ...FLOOR_LYING, torso: -14, handT: [6, 18], caption: 'Lower slowly' },
    ],
    names: ['Sit-Up'],
  },
  legRaise: {
    active: 'abs', gear: [['pad', 36, 128, 94, 9], ['post', 50, 137, 50, 180], ['post', 116, 137, 116, 180]],
    poses: [
      { hip: [118, 117], torso: -90, arm: [84, 90], leg: [92, 92], toe: 160, caption: 'Raise your legs' },
      { hip: [118, 117], torso: -90, arm: [84, 90], leg: [172, 172], toe: 240, caption: 'Lower slowly' },
    ],
    names: ['Flat Bench Lying Leg Raise'],
  },
  hangingLegRaise: {
    active: 'abs', elbow: 1, gear: [['dot', 112, -20], ['post', 112, -20, 70, -20]],
    poses: [
      { hip: [110, 88], torso: 0, hand: [112, -20], leg: [0, 0], toe: 40, caption: 'Raise your legs' },
      { hip: [108, 88], torso: -4, hand: [112, -20], leg: [94, 92], toe: 140, caption: 'Lower without swinging' },
    ],
    names: ['Hanging Leg Raise'],
  },
  plank: {
    active: 'abs',
    poses: [
      { hip: [101, 153], torso: 80, arm: [0, 90], foot: [24, 168], toe: 20, time: 1600, caption: 'Hold, body straight' },
      { hip: [101, 154], torso: 80, arm: [0, 90], foot: [24, 168], toe: 20, time: 1600, caption: 'Keep breathing' },
    ],
    names: ['Plank'],
  },
  mountainClimber: {
    active: 'abs', elbow: -1,
    poses: [
      { hip: [102, 136], torso: 69, hand: [150, 174], foot: [112, 168], foot2: [28, 168], toe: 20, hold: 60, time: 450, caption: 'Drive one knee in' },
      { hip: [102, 136], torso: 69, hand: [150, 174], foot: [28, 168], foot2: [112, 168], toe: 20, hold: 60, time: 450, caption: 'Switch legs' },
    ],
    names: ['Mountain Climbers'],
  },
  cableCrunch: {
    active: 'abs', elbow: 1, cable: [[156, -30]],
    poses: [
      { hip: [98, 138], torso: 14, handT: [14, 14], leg: [0, -90], toe: -90, caption: 'Curl down, hips still' },
      { hip: [98, 138], torso: 84, handT: [14, 14], leg: [0, -90], toe: -90, caption: 'Return slowly' },
    ],
    names: ['Cable Crunch', 'Rope Crunch'],
  },
  calfRaise: {
    active: 'shin', load: 'auto',
    poses: [
      { hip: [110, 97], foot: [110, 174], toePin: [124, 178], arm: [0, 0], time: 900, caption: 'Rise onto your toes' },
      { hip: [112, 85], foot: [114, 163], toePin: [124, 178], arm: [0, 0], caption: 'Lower slowly' },
    ],
    names: ['Standing Dumbbell Calf Raise'],
  },
  barbellCalfRaise: {
    active: 'shin', load: 'barbell', grip: 'back', elbow: -1, copy: 'calfRaise', change: { arm: undefined, handT: [6, -2] },
    names: ['Standing Barbell Calf Raise', 'Rocking Standing Calf Raise', 'Smith Machine Calf Raise'],
  },
  seatedCalfRaise: {
    active: 'shin', elbow: 1,
    gear: [['pad', 56, 138, 46, 9], ['post', 80, 147, 80, 180], ['box', 130, 172, 26, 8]],
    attach: { to: 'knee', shape: 'roller' },
    poses: [
      { hip: [84, 128], torso: 4, hand: [120, 118], foot: [124, 170], toePin: [140, 170], time: 900, caption: 'Push up onto your toes' },
      { hip: [84, 128], torso: 4, hand: [120, 108], foot: [126, 156], toePin: [140, 170], caption: 'Lower slowly' },
    ],
    names: ['Seated Calf Raise'],
  },
  legPress: {
    active: 'thigh', knee: -1, elbow: 1,
    gear: [['line', 62, 172, 14, 118], ['line', 60, 171, 92, 171], ['post', 100, 150, 190, 54]],
    attach: { to: 'foot', shape: 'sled' },
    poses: [
      { hip: [72, 156], torso: -42, hand: [70, 158], foot: [128, 100], toe: 225, caption: 'Lower towards your chest' },
      { hip: [72, 156], torso: -42, hand: [70, 158], foot: [104, 124], toe: 225, caption: 'Push, but keep knees soft' },
    ],
    names: ['Leg Press', 'Narrow Stance Leg Press', 'Smith Machine Leg Press'],
  },
  legExtension: {
    active: 'thigh', elbow: -1,
    gear: [['pad', 66, 132, 58, 9], ['line', 70, 130, 62, 72], ['post', 94, 141, 94, 180]],
    attach: { to: 'ankle', shape: 'roller' },
    poses: [
      { hip: [86, 122], torso: -8, hand: [90, 128], leg: [90, -4], toe: 80, caption: 'Straighten your legs' },
      { hip: [86, 122], torso: -8, hand: [90, 128], leg: [90, 86], toe: 170, caption: 'Lower slowly' },
    ],
    names: ['Leg Extensions'],
  },
  lyingLegCurl: {
    active: 'thigh', gear: [['pad', 44, 128, 100, 9], ['post', 58, 137, 58, 180], ['post', 130, 137, 130, 180]],
    attach: { to: 'ankle', shape: 'roller', offset: [0, -10] },
    poses: [
      { hip: [118, 117], torso: -90, arm: [20, 30], leg: [90, 92], toe: 60, caption: 'Curl your heels up' },
      { hip: [118, 117], torso: -90, arm: [20, 30], leg: [90, 196], toe: 150, caption: 'Lower slowly' },
    ],
    names: ['Lying Leg Curls'],
  },
  seatedLegCurl: {
    active: 'thigh', elbow: -1,
    gear: [['pad', 66, 132, 58, 9], ['line', 70, 130, 62, 72], ['post', 94, 141, 94, 180]],
    attach: { to: 'ankle', shape: 'roller', offset: [0, 10] },
    poses: [
      { hip: [86, 122], torso: -8, hand: [90, 128], leg: [90, 82], toe: 170, caption: 'Curl your heels under you' },
      { hip: [86, 122], torso: -8, hand: [90, 128], leg: [90, -22], toe: 60, caption: 'Return slowly' },
    ],
    names: ['Seated Leg Curl'],
  },
  standingLegCurl: {
    active: 'thigh', elbow: -1,
    gear: [['post', 152, 60, 152, 180], ['post', 152, 78, 140, 78]],
    attach: { to: 'ankle', shape: 'roller', offset: [-9, -3] },
    poses: [
      { hip: [108, 97], torso: 8, hand: [142, 78], leg: [0, 0], leg2: [0, 0], toe: 90, toe2: 90, caption: 'Curl one heel up' },
      { hip: [108, 97], torso: 8, hand: [142, 78], leg: [0, -98], leg2: [0, 0], toe: -10, toe2: 90, caption: 'Lower slowly' },
    ],
    names: ['Standing Leg Curl'],
  },
  gluteBridge: {
    active: 'hip',
    poses: [
      { hip: [122, 166], torso: -92, arm: [84, 90], foot: [164, 174], caption: 'Squeeze and lift your hips' },
      { hip: [114, 140], torso: -122, arm: [66, 78], foot: [164, 174], caption: 'Lower slowly' },
    ],
    names: ['Butt Lift (Bridge)'],
  },
  barbellBridge: {
    active: 'hip', load: 'barbell', grip: 'hips', elbow: 1,
    poses: [
      { hip: [122, 166], torso: -92, hand: [116, 152], foot: [164, 174], caption: 'Squeeze and lift your hips' },
      { hip: [114, 140], torso: -122, hand: [108, 128], foot: [164, 174], caption: 'Lower slowly' },
    ],
    names: ['Barbell Glute Bridge'],
  },
  hipThrust: {
    active: 'hip', load: 'barbell', grip: 'hips', elbow: 1, gear: [['box', 30, 148, 38, 32]],
    poses: [
      { hip: [104, 164], torso: -56, hand: [106, 150], foot: [162, 174], caption: 'Drive your hips up' },
      { hip: [114, 136], torso: -86, hand: [112, 122], foot: [162, 174], caption: 'Lower slowly' },
    ],
    names: ['Barbell Hip Thrust'],
  },
  gluteKickback: {
    active: 'hip', elbow: -1,
    poses: [
      { hip: [90, 134], torso: 72, hand: [140, 174], leg: [0, -90], leg2: [0, -90], toe: -90, toe2: -90, caption: 'Push one heel up' },
      { hip: [90, 134], torso: 72, hand: [140, 174], leg: [-84, -180], leg2: [0, -90], toe: -100, toe2: -90, caption: 'Lower slowly' },
    ],
    names: ['Glute Kickback'],
  },
  cableKickback: {
    active: 'hip', elbow: -1, gear: [['post', 196, -20, 196, 180]], ankleCable: [194, 170],
    poses: [
      { hip: [108, 97], torso: 14, hand: [158, 62], leg: [10, 4], leg2: [0, 0], toe: 80, toe2: 90, caption: 'Push one leg straight back' },
      { hip: [108, 97], torso: 20, hand: [158, 62], leg: [-38, -42], leg2: [0, 0], toe: 40, toe2: 90, caption: 'Return slowly' },
    ],
    names: ['One-Legged Cable Kickback'],
  },
  hyperextension: {
    active: 'back', elbow: 1, gear: [['line', 98, 118, 124, 124], ['post', 112, 122, 112, 180], ['post', 56, 170, 112, 178]],
    poses: [
      { hip: [114, 108], torso: 46, handT: [10, -16], foot: [60, 164], toe: 60, caption: 'Lower, back flat' },
      { hip: [114, 108], torso: 138, handT: [10, -16], foot: [60, 164], toe: 60, caption: 'Raise until your body is straight' },
    ],
    names: ['Hyperextensions (Back Extensions)'],
  },
  run: {
    active: 'thigh', linear: true, gear: TREADMILL,
    poses: [
      { hip: [108, 92], torso: 10, leg: [38, 6], leg2: [-24, -70], arm: [-40, 40], arm2: [35, 125], hold: 0, time: 190, caption: 'Run tall, light feet' },
      { hip: [108, 95], torso: 10, leg: [6, -2], leg2: [10, -92], arm: [-5, 75], arm2: [0, 80], hold: 0, time: 190, caption: 'Run tall, light feet' },
      { hip: [108, 92], torso: 10, leg: [-24, -70], leg2: [38, 6], arm: [35, 125], arm2: [-40, 40], hold: 0, time: 190, caption: 'Run tall, light feet' },
      { hip: [108, 95], torso: 10, leg: [10, -92], leg2: [6, -2], arm: [0, 80], arm2: [-5, 75], hold: 0, time: 190, caption: 'Run tall, light feet' },
    ],
    names: ['Running, Treadmill', 'Jogging, Treadmill'],
  },
  walk: {
    active: 'thigh', linear: true, gear: TREADMILL,
    poses: [
      { hip: [108, 100], torso: 3, leg: [24, 16], leg2: [-20, -34], arm: [-20, -10], arm2: [18, 30], hold: 0, time: 320, caption: 'Walk tall, heel to toe' },
      { hip: [108, 97], torso: 3, leg: [0, 0], leg2: [12, -42], arm: [0, 8], arm2: [0, 8], hold: 0, time: 320, caption: 'Walk tall, heel to toe' },
      { hip: [108, 100], torso: 3, leg: [-20, -34], leg2: [24, 16], arm: [18, 30], arm2: [-20, -10], hold: 0, time: 320, caption: 'Walk tall, heel to toe' },
      { hip: [108, 97], torso: 3, leg: [12, -42], leg2: [0, 0], arm: [0, 8], arm2: [0, 8], hold: 0, time: 320, caption: 'Walk tall, heel to toe' },
    ],
    names: ['Walking, Treadmill'],
  },
  cycle: {
    active: 'thigh', linear: true, elbow: 1,
    gear: [['pad', 74, 102, 30, 8], ['post', 90, 110, 126, 156], ['post', 126, 156, 158, 92], ['post', 146, 88, 162, 92], ['post', 80, 180, 180, 180], ['post', 126, 156, 126, 180], ['ring', 126, 152, 15]],
    poses: Array.from({ length: 8 }, (_, index) => {
      const angle = (index * Math.PI) / 4;
      const pedal = (turn) => [124 + Math.cos(angle + turn) * 15, 148 + Math.sin(angle + turn) * 15];
      return { hip: [92, 92], torso: 34, hand: [150, 84], foot: pedal(0), foot2: pedal(Math.PI), hold: 0, time: 130, caption: 'Pedal smoothly' };
    }),
    names: ['Bicycling, Stationary'],
  },
};

// Fill in movements that reuse another's poses.
Object.values(MOVEMENTS).forEach((movement) => {
  const { copy, change = {} } = movement;
  if (!copy) return;
  movement.poses = MOVEMENTS[copy].poses.map((pose) => {
    const next = { ...pose, ...change };
    Object.keys(next).forEach((key) => next[key] === undefined && delete next[key]);
    return next;
  });
  movement.gear ??= MOVEMENTS[copy].gear;
});

const BY_NAME = new Map(
  Object.entries(MOVEMENTS).flatMap(([id, { names }]) => names.map((name) => [name, id]))
);

const LOADS = { barbell: 'barbell', 'e-z curl bar': 'barbell', dumbbell: 'dumbbell', kettlebells: 'kettlebell' };

export function hasDemo(exercise) {
  return BY_NAME.has(exercise.name);
}

export function demoFor(exercise) {
  const movement = MOVEMENTS[BY_NAME.get(exercise.name)];
  if (!movement) return null;
  if (movement.load !== 'auto') return movement;
  const smith = exercise.name.includes('Smith');
  return { ...movement, load: smith ? 'barbell' : LOADS[exercise.equipment] };
}
