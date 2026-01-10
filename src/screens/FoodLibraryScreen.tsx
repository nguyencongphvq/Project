import React, { useEffect, useMemo, useState } from "react";
import { Button, FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { subscribeFoodLibrary, FoodLibraryDoc } from "../firebase/nutritionRepo";
import { DEFAULT_FOODS } from "../data/defaultFoods";
import { FoodLibraryItem } from "../types/models";

type Pick = (item: FoodLibraryItem) => void;

export default function FoodLibraryScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;
  const onPick: Pick | undefined = route?.params?.onPick;

  const [q, setQ] = useState("");
  const [userFoods, setUserFoods] = useState<FoodLibraryDoc[]>([]);

  useEffect(() => {
    const unsub = subscribeFoodLibrary(uid, setUserFoods);
    return unsub;
  }, [uid]);

  const allFoods = useMemo(() => {
    const merged: FoodLibraryItem[] = [
      ...DEFAULT_FOODS,
      ...userFoods.map(f => ({
        name: f.name, calories: f.calories, carb: f.carb, protein: f.protein, fat: f.fat, unit: f.unit, createdAt: f.createdAt
      })),
    ];
    const key = q.trim().toLowerCase();
    if (!key) return merged;
    return merged.filter(x => x.name.toLowerCase().includes(key));
  }, [q, userFoods]);

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Food Library</Text>

      <TextInput
        placeholder="Tìm món ăn..."
        value={q}
        onChangeText={setQ}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }}
      />

      <Button title="Thêm món của bạn" onPress={() => navigation.navigate("AddLibraryFood")} />

      <FlatList
        data={allFoods}
        keyExtractor={(item, idx) => item.name + idx}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              if (onPick) onPick(item);
              navigation.goBack();
            }}
            style={{ borderWidth: 1, borderRadius: 12, padding: 12 }}
          >
            <Text style={{ fontWeight: "800" }}>{item.name}</Text>
            <Text>{item.calories} kcal • C{item.carb} P{item.protein} F{item.fat} • {item.unit}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
