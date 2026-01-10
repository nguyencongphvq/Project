import React, { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { addFoodLibraryItem } from "../firebase/nutritionRepo";

export default function AddLibraryFoodScreen({ navigation }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;

  const [name, setName] = useState("");
  const [unit, setUnit] = useState("1 phần");
  const [calories, setCalories] = useState("");
  const [carb, setCarb] = useState("");
  const [protein, setProtein] = useState("");
  const [fat, setFat] = useState("");

  const onSave = async () => {
    const cals = Number(calories);
    if (!name.trim() || !cals || cals <= 0) {
      Alert.alert("Lỗi", "Vui lòng nhập tên và calories hợp lệ.");
      return;
    }

    try {
      await addFoodLibraryItem(uid, {
        name: name.trim(),
        unit: unit.trim() || "1 phần",
        calories: cals,
        carb: Number(carb || 0),
        protein: Number(protein || 0),
        fat: Number(fat || 0),
      });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Thêm món vào thư viện</Text>

      <TextInput placeholder="Tên món" value={name} onChangeText={setName}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <TextInput placeholder="Đơn vị (vd: 100g, 1 phần)" value={unit} onChangeText={setUnit}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <TextInput placeholder="Calories" keyboardType="number-pad" value={calories} onChangeText={setCalories}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <TextInput placeholder="Carb" keyboardType="decimal-pad" value={carb} onChangeText={setCarb}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />
      <TextInput placeholder="Protein" keyboardType="decimal-pad" value={protein} onChangeText={setProtein}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />
      <TextInput placeholder="Fat" keyboardType="decimal-pad" value={fat} onChangeText={setFat}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }} />

      <Button title="Lưu" onPress={onSave} />
    </View>
  );
}
