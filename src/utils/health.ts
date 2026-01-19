import { ActivityLevel, Gender } from "../types/models";

export function calcBMI(weightKg: number, heightCm: number) {
  const h = heightCm / 100;
  if (!h || h <= 0) return 0;
  return weightKg / (h * h);
}

export function calcBMR(
  gender: Gender,
  weightKg: number,
  heightCm: number,
  age: number
) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}

export function activityFactor(level: ActivityLevel) {
  switch (level) {
    case "low":
      return 1.2;
    case "moderate":
      return 1.55;
    case "high":
      return 1.725;
    default:
      return 1.2;
  }
}

export function calcTDEE(bmr: number, level: ActivityLevel) {
  return bmr * activityFactor(level);
}

export function bmiCategoryVN(bmi: number) {
  if (!bmi || bmi <= 0) return "Chưa có dữ liệu";

  if (bmi < 18.5) return "Gầy";
  if (bmi < 25) return "Bình thường";
  if (bmi < 30) return "Thừa cân";
  return "Béo phì";
}
