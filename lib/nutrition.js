// BMI, calorie and macro targets. Pure functions: no I/O.

export const ACTIVITY = {
  sedentary: { label: 'Little or no exercise', factor: 1.2 },
  light:     { label: '1–3 workouts a week', factor: 1.375 },
  moderate:  { label: '3–5 workouts a week', factor: 1.55 },
  active:    { label: '6–7 workouts a week', factor: 1.725 },
  athlete:   { label: 'Hard training twice a day', factor: 1.9 },
};

export const BODY_GOALS = {
  lose:     { label: 'Lose fat', calories: -500, proteinPerKg: 2.0 },
  maintain: { label: 'Maintain', calories: 0, proteinPerKg: 1.6 },
  gain:     { label: 'Build muscle', calories: 300, proteinPerKg: 1.8 },
};

export function validateNutritionInput(body = {}) {
  const errors = [];
  const weightKg = Number(body.weightKg);
  const heightCm = Number(body.heightCm);
  const age = Number(body.age);
  const sex = body.sex;
  const activity = body.activity ?? 'moderate';
  const goal = body.goal ?? 'maintain';

  if (!(weightKg >= 25 && weightKg <= 350)) errors.push('weightKg must be between 25 and 350');
  if (!(heightCm >= 100 && heightCm <= 250)) errors.push('heightCm must be between 100 and 250');
  if (!(Number.isInteger(age) && age >= 13 && age <= 100)) errors.push('age must be a whole number from 13 to 100');
  if (sex !== 'male' && sex !== 'female') errors.push('sex must be male or female');
  if (!ACTIVITY[activity]) errors.push(`activity must be one of: ${Object.keys(ACTIVITY).join(', ')}`);
  if (!BODY_GOALS[goal]) errors.push(`goal must be one of: ${Object.keys(BODY_GOALS).join(', ')}`);

  return { errors, input: { weightKg, heightCm, age, sex, activity, goal } };
}

export function bmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateNutrition({ weightKg, heightCm, age, sex, activity, goal }) {
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  // Mifflin–St Jeor equation.
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  const tdee = bmr * ACTIVITY[activity].factor;
  const g = BODY_GOALS[goal];
  const floor = sex === 'male' ? 1500 : 1200;
  const targetCalories = Math.max(floor, tdee + g.calories);

  const proteinG = weightKg * g.proteinPerKg;
  const fatG = (targetCalories * 0.25) / 9;
  const carbsG = Math.max(0, (targetCalories - proteinG * 4 - fatG * 9) / 4);

  const round = (n) => Math.round(n);
  return {
    bmi: Math.round(bmi * 10) / 10,
    bmiCategory: bmiCategory(bmi),
    healthyWeightRangeKg: [
      Math.round(18.5 * heightM * heightM * 10) / 10,
      Math.round(24.9 * heightM * heightM * 10) / 10,
    ],
    bmr: round(bmr),
    tdee: round(tdee),
    targetCalories: round(targetCalories),
    goal: g.label,
    macros: { proteinG: round(proteinG), carbsG: round(carbsG), fatG: round(fatG) },
    waterLitres: Math.round(weightKg * 0.035 * 10) / 10,
  };
}
