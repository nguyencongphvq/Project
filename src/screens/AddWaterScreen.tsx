import React, { useMemo, useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { addWaterLog } from "../firebase/waterRepo";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}
function nowTimeStr() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export default function AddWaterScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;
  const date: string = route?.params?.date; // truyền từ WaterScreen

  const [amount, setAmount] = useState<string>("");

  const time = useMemo(() => nowTimeStr(), []);

  const onSave = async () => {
    const ml = Number(amount);
    if (!date || !ml || ml <= 0) {
      Alert.alert("Lỗi", "Vui lòng nhập số ml hợp lệ.");
      return;
    }

    try {
      await addWaterLog(uid, { date, amountMl: ml, time });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Thêm nước uống</Text>
      <Text style={{ color: "#555" }}>Ngày: {date} • Giờ: {time}</Text>

      <TextInput
        placeholder="Nhập ml (vd: 250)"
        keyboardType="number-pad"
        value={amount}
        onChangeText={setAmount}
        style={{ borderWidth: 1, padding: 12, borderRadius: 10 }}
      />

      <Button title="Lưu" onPress={onSave} />
    </View>
  );
}
