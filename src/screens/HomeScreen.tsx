// src/screens/HomeScreen.tsx
import React, { useCallback, useMemo, useState } from "react";
import { Alert, RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useAuth } from "../context/AuthContext";
import { getProfile } from "../firebase/profileRepo";
import { getLatestWeight, getRecentWeights } from "../firebase/weightRepo";
import { subscribeWaterByDate } from "../firebase/waterRepo";
import { subscribeFoodsByDate } from "../firebase/nutritionRepo";

import { calcBMI, calcBMR, calcTDEE } from "../utils/health";
import { UserProfile } from "../types/models";

type WeightLogLite = { date: string; weightKg: number };

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function bmiCategoryVN(bmi: number) {
  if (!bmi || bmi <= 0) return "Chưa có dữ liệu";
  if (bmi < 18.5) return "Gầy";
  if (bmi < 25) return "Bình thường";
  if (bmi < 30) return "Thừa cân";
  return "Béo phì";
}

function daysBetween(a: string, b: string) {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.max(1, Math.round((db - da) / (1000 * 60 * 60 * 24)));
}

// Ước tính số ngày đạt mục tiêu dựa trên xu hướng cân gần đây
function estimateGoalDays(weightsAsc: WeightLogLite[], goalWeightKg: number) {
  if (weightsAsc.length < 2) return null;

  const first = weightsAsc[0];
  const last = weightsAsc[weightsAsc.length - 1];

  const d = daysBetween(first.date, last.date);
  const rate = (last.weightKg - first.weightKg) / d; // kg/day

  if (Math.abs(rate) < 0.001) return null;

  const delta = goalWeightKg - last.weightKg;
  const eta = delta / rate;

  if (!isFinite(eta) || eta <= 0) return 0;
  return Math.ceil(eta);
}

export default function HomeScreen() {
  const { user } = useAuth();
  const uid = user?.uid!;
  const today = toDateStr(new Date());

  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [etaDays, setEtaDays] = useState<number | null>(null);

  const [waterTotal, setWaterTotal] = useState(0);
  const [calIn, setCalIn] = useState(0);

  const [refreshing, setRefreshing] = useState(false);

  const currentWeightKg = latestWeight ?? profile?.weightKg ?? 0;

  const bmi = useMemo(() => {
    if (!profile || !currentWeightKg) return 0;
    return calcBMI(currentWeightKg, profile.heightCm);
  }, [profile, currentWeightKg]);

  const bodyStatus = useMemo(() => bmiCategoryVN(bmi), [bmi]);

  const tdee = useMemo(() => {
    if (!profile) return 0;
    const bmr = calcBMR(profile.gender, profile.weightKg, profile.heightCm, profile.age);
    return calcTDEE(bmr, profile.activityLevel);
  }, [profile]);

  const calRemain = useMemo(() => {
    if (!tdee) return 0;
    return Math.round(tdee - calIn);
  }, [tdee, calIn]);

  const waterGoal = profile?.waterGoalMl ?? 2000;
  const waterPercent = useMemo(() => {
    if (waterGoal <= 0) return 0;
    return Math.min(100, (waterTotal / waterGoal) * 100);
  }, [waterTotal, waterGoal]);

  const suggestion = useMemo(() => {
    if (!profile)
      return "👉 Vào Profile nhập đủ tuổi/giới tính/chiều cao/mức độ hoạt động để tính TDEE.";
    if (!tdee)
      return "👉 Chưa tính được TDEE. Kiểm tra lại thông tin Profile.";

    const parts: string[] = [];

    // Gợi ý theo BMI
    if (bodyStatus === "Gầy") parts.push("🧍 Bạn đang Gầy: ưu tiên tăng dinh dưỡng (protein + calo lành mạnh).");
    if (bodyStatus === "Bình thường") parts.push("🧍 BMI Bình thường: duy trì ăn uống & vận động đều.");
    if (bodyStatus === "Thừa cân") parts.push("🧍 Thừa cân: hạn chế đồ ngọt/chiên, tăng vận động nhẹ.");
    if (bodyStatus === "Béo phì") parts.push("🧍 Béo phì: nên điều chỉnh lối sống, cân nhắc tư vấn chuyên gia nếu cần.");

    // Gợi ý theo Calo
    if (calIn === 0) {
      parts.push("🔥 Hôm nay chưa ghi món ăn. Vào Nutrition thêm bữa để theo dõi calo.");
    } else if (calRemain > 200) {
      parts.push(`🔥 Còn thiếu ~${calRemain} kcal so với TDEE. Ăn thêm nhẹ (ưu tiên protein + rau).`);
    } else if (calRemain < -200) {
      parts.push(`🔥 Đang vượt ~${Math.abs(calRemain)} kcal so với TDEE. Nên giảm đồ ngọt/chiên và đi bộ thêm.`);
    } else {
      parts.push("🔥 Calo hôm nay đang gần mức mục tiêu.");
    }

    // Gợi ý theo Nước
    if (waterPercent < 50) parts.push("💧 Nước uống còn thấp. Nhớ uống thêm để đạt mục tiêu hôm nay.");
    else if (waterPercent >= 100) parts.push("💧 Bạn đã đạt mục tiêu nước hôm nay ✅");

    // Gợi ý theo mục tiêu cân
    if (profile.goalType === "lose") parts.push("🎯 Mục tiêu giảm cân: ưu tiên thâm hụt nhẹ + đều đặn.");
    if (profile.goalType === "gain") parts.push("🎯 Mục tiêu tăng cân: ăn đủ bữa + tăng protein và calo lành mạnh.");
    if (profile.goalType === "maintain") parts.push("🎯 Duy trì: giữ calo gần TDEE, ngủ đủ và vận động nhẹ.");

    return parts.join("\n");
  }, [profile, tdee, calIn, calRemain, waterPercent, bodyStatus]);

  const load = async () => {
    try {
      const p = await getProfile(uid);
      setProfile(p);

      const lw = await getLatestWeight(uid);
      setLatestWeight(lw?.weightKg ?? null);

      if (p?.goalWeightKg) {
        const recentDesc = await getRecentWeights(uid, 14);
        const recentAsc = [...recentDesc].reverse() as WeightLogLite[];
        const eta = estimateGoalDays(recentAsc, p.goalWeightKg);
        setEtaDays(eta);
      } else {
        setEtaDays(null);
      }
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không load được Dashboard");
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!uid) return;

      load();

      const unsubWater = subscribeWaterByDate(uid, today, (rows: any[]) => {
        const total = rows.reduce((s, x) => s + (x.amountMl || 0), 0);
        setWaterTotal(total);
      });

      const unsubFoods = subscribeFoodsByDate(uid, today, (rows: any[]) => {
        const totalCals = rows.reduce((s, x) => s + (x.calories || 0), 0);
        setCalIn(Math.round(totalCals));
      });

      return () => {
        unsubWater();
        unsubFoods();
      };
    }, [uid, today])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ fontSize: 24, fontWeight: "800" }}>Dashboard</Text>
      <Text style={{ color: "#666" }}>Hôm nay: {today}</Text>

      {/* 🧍 Trạng thái cơ thể (BMI) */}
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "900" }}>🧍 Trạng thái cơ thể</Text>
        <Text>BMI: {bmi ? bmi.toFixed(1) : "-"}</Text>
        <Text style={{ fontSize: 18, fontWeight: "900" }}>{bodyStatus}</Text>
        {!profile ? (
          <Text style={{ color: "#777" }}>
            Tip: vào Profile nhập chiều cao + giới tính + tuổi + cân nặng để tính đầy đủ.
          </Text>
        ) : null}
      </View>

      {/* ⚖️ Cân nặng + ETA */}
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "900" }}>⚖️ Cân nặng</Text>
        <Text>Hiện tại: {latestWeight ?? "-"} kg</Text>
        <Text>Mục tiêu: {profile?.goalWeightKg ?? "-"} kg</Text>

        <Text style={{ marginTop: 6 }}>
          {etaDays === null
            ? "Chưa đủ dữ liệu để dự đoán (cần >= 2 lần ghi cân)."
            : etaDays === 0
            ? "Bạn đang đạt/đã vượt mục tiêu theo xu hướng hiện tại ✅"
            : `Ước tính còn khoảng ${etaDays} ngày để đạt mục tiêu.`}
        </Text>
      </View>

      {/* 🔥 Bảng Calo */}
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 }}>
        <Text style={{ fontWeight: "900" }}>🔥 Calo hôm nay</Text>

        <View style={{ borderWidth: 1, borderRadius: 12, overflow: "hidden" }}>
          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1, padding: 10, borderRightWidth: 1 }}>
              <Text style={{ color: "#666" }}>Đã nạp</Text>
              <Text style={{ fontWeight: "900", fontSize: 18 }}>{calIn} kcal</Text>
            </View>

            <View style={{ flex: 1, padding: 10, borderRightWidth: 1 }}>
              <Text style={{ color: "#666" }}>TDEE</Text>
              <Text style={{ fontWeight: "900", fontSize: 18 }}>
                {tdee ? Math.round(tdee) : "-"} kcal
              </Text>
            </View>

            <View style={{ flex: 1, padding: 10 }}>
              <Text style={{ color: "#666" }}>
                {tdee ? (calRemain >= 0 ? "Còn thiếu" : "Vượt") : "-"}
              </Text>
              <Text style={{ fontWeight: "900", fontSize: 18 }}>
                {tdee ? Math.abs(calRemain) : "-"} kcal
              </Text>
            </View>
          </View>
        </View>

        {!tdee ? (
          <Text style={{ color: "#777" }}>
            Tip: vào Profile nhập đủ tuổi/giới tính/chiều cao/mức độ hoạt động để tính TDEE.
          </Text>
        ) : null}
      </View>

      {/* 💧 Nước */}
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }}>
        <Text style={{ fontWeight: "900" }}>💧 Nước uống</Text>
        <Text>
          {waterTotal} / {waterGoal} ml ({waterPercent.toFixed(0)}%)
        </Text>

        <View style={{ height: 14, borderWidth: 1, borderRadius: 999, overflow: "hidden" }}>
          <View style={{ width: `${waterPercent}%`, height: "100%" }} />
        </View>
      </View>

      {/* 📌 Gợi ý */}
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "900" }}>📌 Gợi ý</Text>
        <Text style={{ color: "#555", lineHeight: 20 }}>{suggestion}</Text>
      </View>
    </ScrollView>
  );
}
