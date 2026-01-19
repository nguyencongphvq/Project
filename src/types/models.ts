export type Gender = "male" | "female";
export type ActivityLevel = "low" | "moderate" | "high";
export type GoalType = "lose" | "gain" | "maintain";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type Mood = "strong" | "normal" | "tired" | "stress";

export type DiaryEntry = {
  date: string;         // YYYY-MM-DD
  title?: string;
  content: string;
  mood?: Mood;
  createdAt: number;
  updatedAt: number;
};

export type UserProfile = {
  fullName: string;
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  goalWeightKg: number;
  waterGoalMl: number;
  updatedAt: number;
};

export type WeightLog = {
  date: string;      // "YYYY-MM-DD"
  weightKg: number;
  createdAt: number;
};

export type FoodLog = {
  date: string;       // "YYYY-MM-DD"
  mealType: MealType;
  name: string;
  calories: number;
  carb: number;
  protein: number;
  fat: number;
  createdAt: number;
};

export type FoodLibraryItem = {
  name: string;
  calories: number;
  carb: number;
  protein: number;
  fat: number;
  unit: string;       // ví dụ: "1 phần", "100g"
  createdAt: number;
};

export type WaterLog = {
  date: string;      // "YYYY-MM-DD"
  amountMl: number;  // ml
  time: string;      // "HH:mm"
  createdAt: number;
};

export type HeartRateLog = {
  date: string;      // "YYYY-MM-DD"
  bpm: number;       // nhịp tim (beats per minute)
  note?: string;     // ghi chú: nghỉ/ngủ/tập/...
  createdAt: number;
  updatedAt: number;
};

