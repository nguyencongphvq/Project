import React, { useMemo, useState } from "react";
import { Alert, Button, ScrollView, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { addHeartRate } from "../firebase/heartRateRepo";
import { HeartRateLog } from "../types/models";

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function AddHeartRateScreen() {
  const { user } = useAuth();
  const uid = user?.uid!;
  const nav = useNavigation<any>();

  const today = useMemo(() => toDateStr(new Date()), []);
  const [bpm, setBpm] = useState("");
  const [note, setNote] = useState("");

  const onSave = async () => {
    const n = Number(bpm);
    if (!n || n < 30 || n > 220) {
      return Alert.alert("Lỗi", "Vui lòng nhập BPM hợp lệ (30–220).");
    }

    const now = Date.now();
    const data: HeartRateLog = {
      date: today,
      bpm: n,
      note: note.trim() ? note.trim() : undefined,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await addHeartRate(uid, data);
      Alert.alert("OK", "Đã lưu nhịp tim");
      nav.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được");
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <Text style={{ fontSize: 20, fontWeight: "800" }}>Nhập nhịp tim • {today}</Text>

      <TextInput
        placeholder="Nhịp tim (bpm)"
        keyboardType="numeric"
        value={bpm}
        onChangeText={setBpm}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />

      <TextInput
        placeholder="Ghi chú (nghỉ ngơi / sau tập / ...)"
        value={note}
        onChangeText={setNote}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />

      <Button title="Lưu" onPress={onSave} />
      <View style={{ height: 8 }} />
      <Text style={{ color: "#777" }}>
        Tip: đo bằng đồng hồ/thiết bị, rồi nhập vào để theo dõi theo ngày.
      </Text>
    </ScrollView>
  );
}
