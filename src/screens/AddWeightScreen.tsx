import React, { useMemo, useState } from "react";
import { Alert, Button, Platform, Text, TextInput, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAuth } from "../context/AuthContext";
import { addWeight, updateWeight, WeightDoc } from "../firebase/weightRepo";

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function AddWeightScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;

  const editing: WeightDoc | undefined = route?.params?.editing;

  const initialDate = useMemo(() => {
    if (editing?.date) return new Date(editing.date + "T00:00:00");
    return new Date();
  }, [editing?.date]);

  const [date, setDate] = useState<Date>(initialDate);
  const [showPicker, setShowPicker] = useState(false);
  const [weight, setWeight] = useState<string>(editing ? String(editing.weightKg) : "");

  const onSave = async () => {
    const w = Number(weight);
    if (!w || w <= 0) {
      Alert.alert("Lỗi", "Cân nặng không hợp lệ.");
      return;
    }

    const dateStr = toDateStr(date);

    try {
      if (editing) {
        await updateWeight(uid, editing.id, dateStr, w);
      } else {
        await addWeight(uid, dateStr, w);
      }
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được cân nặng");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>
        {editing ? "Sửa cân nặng" : "Thêm cân nặng"}
      </Text>

      <Text style={{ fontWeight: "600" }}>Ngày</Text>
      <View style={{ gap: 8 }}>
        <TextInput
          value={toDateStr(date)}
          editable={false}
          style={{ borderWidth: 1, padding: 12, borderRadius: 10 }}
        />
        <Button title="Chọn ngày" onPress={() => setShowPicker(true)} />
      </View>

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

      <Text style={{ fontWeight: "600" }}>Cân nặng (kg)</Text>
      <TextInput
        placeholder="Ví dụ: 62.5"
        keyboardType="decimal-pad"
        value={weight}
        onChangeText={setWeight}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }}
      />

      <Button title="Lưu" onPress={onSave} />
    </View>
  );
}
