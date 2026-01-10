import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, FlatList, Platform, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../firebase/profileRepo";
import { deleteWaterLog, subscribeWaterByDate, WaterLogDoc, addWaterLog } from "../firebase/waterRepo";
import { UserProfile } from "../types/models";

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function pad2(n: number) {
  return String(n).padStart(2, "0");
}
function timeStrNow() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export default function WaterScreen({ navigation }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;

  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const dateStr = toDateStr(date);

  const [logs, setLogs] = useState<WaterLogDoc[]>([]);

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
    const unsub = subscribeWaterByDate(uid, dateStr, setLogs);
    return unsub;
  }, [uid, dateStr]);

  const goal = profile?.waterGoalMl ?? 2000;

  const total = useMemo(() => logs.reduce((s, x) => s + x.amountMl, 0), [logs]);
  const percent = useMemo(() => (goal > 0 ? Math.min(100, (total / goal) * 100) : 0), [total, goal]);

  const quickAdd = async (ml: number) => {
    try {
      await addWaterLog(uid, { date: dateStr, amountMl: ml, time: timeStrNow() });
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được");
    }
  };

  const onDelete = (item: WaterLogDoc) => {
    Alert.alert("Xóa?", `Xóa ${item.amountMl}ml lúc ${item.time}?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteWaterLog(uid, item.id);
          } catch (e: any) {
            Alert.alert("Lỗi", e?.message ?? "Không xóa được");
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 22, fontWeight: "700" }}>Uống nước</Text>
        <Button title="Nhập" onPress={() => navigation.navigate("AddWater", { date: dateStr })} />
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

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }}>
        <Text style={{ fontWeight: "900" }}>Tiến trình hôm nay</Text>
        <Text>{total} / {goal} ml ({percent.toFixed(0)}%)</Text>

        {/* Progress bar đơn giản */}
        <View style={{ height: 14, borderWidth: 1, borderRadius: 999, overflow: "hidden" }}>
          <View style={{ width: `${percent}%`, height: "100%" }} />
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
          <TouchableOpacity
            onPress={() => quickAdd(100)}
            style={{ borderWidth: 1, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14 }}
          >
            <Text>+100ml</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => quickAdd(200)}
            style={{ borderWidth: 1, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14 }}
          >
            <Text>+200ml</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => quickAdd(300)}
            style={{ borderWidth: 1, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14 }}
          >
            <Text>+300ml</Text>
          </TouchableOpacity>
        </View>

        {!profile && (
          <Text style={{ color: "#777", marginTop: 6 }}>
            Tip: vào Profile đặt mục tiêu nước (waterGoalMl).
          </Text>
        )}
      </View>

      <Text style={{ fontWeight: "800" }}>Lịch sử</Text>

      <FlatList
        data={[...logs].reverse()}
        keyExtractor={(x) => x.id}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ fontWeight: "800" }}>{item.amountMl} ml</Text>
              <Text>{item.time}</Text>
            </View>

            <TouchableOpacity
              onPress={() => onDelete(item)}
              style={{ borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 }}
            >
              <Text>Xóa</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text>Chưa có log nước cho ngày này.</Text>}
      />
    </View>
  );
}
