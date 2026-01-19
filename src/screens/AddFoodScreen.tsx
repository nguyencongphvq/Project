import React, { useMemo, useState } from "react";
import { Alert, Button, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { addFoodLog, updateFoodLog, FoodLogDoc } from "../firebase/nutritionRepo";
import { MealType } from "../types/models";

const MEALS: { key: MealType; label: string }[] = [
  { key: "breakfast", label: "Sáng" },
  { key: "lunch", label: "Trưa" },
  { key: "dinner", label: "Tối" },
  { key: "snack", label: "Phụ" },
];

export default function AddFoodScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;
  const date: string = route?.params?.date; // bắt buộc truyền từ NutritionScreen
  const editing: FoodLogDoc | undefined = route?.params?.editing;

  const [mealType, setMealType] = useState<MealType>(editing?.mealType ?? "breakfast");
  const [name, setName] = useState(editing?.name ?? "");
  const [calories, setCalories] = useState(editing ? String(editing.calories) : "");
  const [carb, setCarb] = useState(editing ? String(editing.carb) : "");
  const [protein, setProtein] = useState(editing ? String(editing.protein) : "");
  const [fat, setFat] = useState(editing ? String(editing.fat) : "");

  const title = useMemo(() => (editing ? "Sửa món ăn" : "Thêm món ăn"), [editing]);

  const openLibrary = () => {
    navigation.navigate("FoodLibrary", {
      onPick: (item: any) => {
        setName(item.name);
        setCalories(String(item.calories));
        setCarb(String(item.carb));
        setProtein(String(item.protein));
        setFat(String(item.fat));
      },
    });
  };

  const onSave = async () => {
    const cals = Number(calories);
    if (!date || !name.trim() || !cals || cals <= 0) {
      Alert.alert("Lỗi", "Hãy nhập tên + calories hợp lệ.");
      return;
    }

    const payload = {
      date,
      mealType,
      name: name.trim(),
      calories: cals,
      carb: Number(carb || 0),
      protein: Number(protein || 0),
      fat: Number(fat || 0),
    };

    try {
      if (editing) await updateFoodLog(uid, editing.id, payload);
      else await addFoodLog(uid, payload);

      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>{title}</Text>
      <Text style={{ color: "#555" }}>Ngày: {date}</Text>

      <Text style={{ fontWeight: "700" }}>Bữa</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {MEALS.map(m => (
          <TouchableOpacity
            key={m.key}
            onPress={() => setMealType(m.key)}
            style={{
              borderWidth: 1,
              borderRadius: 999,
              paddingVertical: 8,
              paddingHorizontal: 12,
              opacity: mealType === m.key ? 1 : 0.5,
            }}
          >
            <Text>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button title="Chọn từ Food Library" onPress={openLibrary} />

      <TextInput placeholder="Tên món" value={name} onChangeText={setName}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <TextInput placeholder="Calories" keyboardType="number-pad" value={calories} onChangeText={setCalories}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TextInput placeholder="Carb" keyboardType="decimal-pad" value={carb} onChangeText={setCarb}
          style={{ flex: 1, borderWidth: 1, padding: 12, borderRadius: 10 }} />
        <TextInput placeholder="Protein" keyboardType="decimal-pad" value={protein} onChangeText={setProtein}
          style={{ flex: 1, borderWidth: 1, padding: 12, borderRadius: 10 }} />
        <TextInput placeholder="Fat" keyboardType="decimal-pad" value={fat} onChangeText={setFat}
          style={{ flex: 1, borderWidth: 1, padding: 12, borderRadius: 10 }} />
      </View>

      <Button title="Lưu" onPress={onSave} />
    </View>
  );
}
