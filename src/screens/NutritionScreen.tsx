import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, FlatList, Platform, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../firebase/profileRepo";
import { deleteFoodLog, FoodLogDoc, subscribeFoodsByDate } from "../firebase/nutritionRepo";
import { MealType, UserProfile } from "../types/models";
import { calcBMR, calcTDEE } from "../utils/health";

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "Sáng",
  lunch: "Trưa",
  dinner: "Tối",
  snack: "Phụ",
};

export default function NutritionScreen({ navigation }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const dateStr = toDateStr(date);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [foods, setFoods] = useState<FoodLogDoc[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProfile(uid);
        setProfile(p);
      } catch (e: any) {
        Alert.alert("Lỗi", e?.message ?? "Không load được profile");
      }
    })();
  }, [uid]);

  useEffect(() => {
    const unsub = subscribeFoodsByDate(uid, dateStr, setFoods);
    return unsub;
  }, [uid, dateStr]);

  const totals = useMemo(() => {
    return foods.reduce(
      (acc, x) => {
        acc.cal += x.calories;
        acc.carb += x.carb;
        acc.protein += x.protein;
        acc.fat += x.fat;
        return acc;
      },
      { cal: 0, carb: 0, protein: 0, fat: 0 }
    );
  }, [foods]);

  const tdee = useMemo(() => {
    if (!profile) return 0;
    const bmr = calcBMR(profile.gender, profile.weightKg, profile.heightCm, profile.age);
    return calcTDEE(bmr, profile.activityLevel);
  }, [profile]);

  const warn = useMemo(() => {
    if (!tdee) return "";
    if (totals.cal > tdee * 1.1) return "⚠️ Hôm nay bạn ăn hơi nhiều so với TDEE.";
    if (totals.cal < tdee * 0.7) return "⚠️ Hôm nay bạn ăn hơi ít so với TDEE.";
    return "✅ Lượng calo hôm nay đang ổn.";
  }, [tdee, totals.cal]);

  const grouped = useMemo(() => {
    const g: Record<MealType, FoodLogDoc[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
    foods.forEach(f => g[f.mealType].push(f));
    return g;
  }, [foods]);

  const onDelete = (item: FoodLogDoc) => {
    Alert.alert("Xóa?", `Xóa "${item.name}"?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteFoodLog(uid, item.id);
          } catch (e: any) {
            Alert.alert("Lỗi", e?.message ?? "Không xóa được");
          }
        },
      },
    ]);
  };

  const mealSections: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 22, fontWeight: "700" }}>Dinh dưỡng</Text>
        <Button title="Thêm món" onPress={() => navigation.navigate("AddFood", { date: dateStr })} />
      </View>

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={{ borderWidth: 1, borderRadius: 12, padding: 12 }}
      >
        <Text style={{ fontWeight: "700" }}>Ngày: {dateStr}</Text>
        <Text style={{ color: "#555" }}>Bấm để đổi ngày</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "800" }}>Tổng hôm nay</Text>
        <Text>Calories: {totals.cal.toFixed(0)} kcal {tdee ? `(TDEE ~ ${tdee.toFixed(0)} kcal)` : ""}</Text>
        <Text>Carb: {totals.carb.toFixed(1)}g • Protein: {totals.protein.toFixed(1)}g • Fat: {totals.fat.toFixed(1)}g</Text>
        <Text style={{ marginTop: 6 }}>{warn}</Text>
        {!profile && <Text style={{ color: "#777" }}>Tip: vào Profile nhập đủ giới tính/tuổi/chiều cao/cân nặng/mức độ hoạt động để tính TDEE.</Text>}
      </View>

      <FlatList
        data={mealSections}
        keyExtractor={(m) => m}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item: meal }) => (
          <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }}>
            <Text style={{ fontWeight: "900" }}>{MEAL_LABEL[meal]}</Text>

            {grouped[meal].length === 0 ? (
              <Text style={{ color: "#666" }}>Chưa có món</Text>
            ) : (
              grouped[meal].map((x) => (
                <View
                  key={x.id}
                  style={{ borderWidth: 1, borderRadius: 12, padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ fontWeight: "800" }}>{x.name}</Text>
                    <Text>{x.calories} kcal • C{x.carb} P{x.protein} F{x.fat}</Text>
                  </View>

                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => navigation.navigate("AddFood", { date: dateStr, editing: x })}
                      style={{ borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10 }}
                    >
                      <Text>Sửa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => onDelete(x)}
                      style={{ borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10 }}
                    >
                      <Text>Xóa</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      />
    </View>
  );
}
