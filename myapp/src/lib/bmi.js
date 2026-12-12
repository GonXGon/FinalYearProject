// WHO adult BMI categories.
const CATEGORIES = [
  { below: 18.5, weightCategory: 'Underweight' },
  { below: 25, weightCategory: 'Normal weight' },
  { below: 30, weightCategory: 'Overweight' },
  { below: 35, weightCategory: 'Obese', obeseClass: 'Class 1' },
  { below: 40, weightCategory: 'Obese', obeseClass: 'Class 2' },
  { below: Infinity, weightCategory: 'Obese', obeseClass: 'Class 3' },
];

// Returns null when the values are not a plausible weight (kg) and height (m).
export function calculateBmi(weight, height) {
  const kg = Number(weight);
  const metres = Number(height);
  if (!(kg >= 20 && kg <= 500) || !(metres >= 0.5 && metres <= 2.8)) return null;

  const bmi = Math.round((kg / (metres * metres)) * 10) / 10;
  const { weightCategory, obeseClass = '' } = CATEGORIES.find(({ below }) => bmi < below);
  return { bmi, weightCategory, obeseClass, weight: kg, height: metres };
}
