import { WeightLog } from "../types/models";

function daysBetween(a: string, b: string) {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.max(1, Math.round((db - da) / (1000 * 60 * 60 * 24)));
}

// rate = kg/ngày (dựa trên first -> last)
export function estimateGoalDays(weightsAsc: WeightLog[], goalWeightKg: number) {
  if (weightsAsc.length < 2) return null;

  const first = weightsAsc[0];
  const last = weightsAsc[weightsAsc.length - 1];

  const d = daysBetween(first.date, last.date);
  const rate = (last.weightKg - first.weightKg) / d; // kg/day

  if (Math.abs(rate) < 0.001) return null; // gần như đứng yên

  const delta = goalWeightKg - last.weightKg; // kg còn lại
  const eta = delta / rate;

  if (!isFinite(eta) || eta <= 0) return 0; // đã đạt/đang vượt mục tiêu theo trend

  return Math.ceil(eta);
}
