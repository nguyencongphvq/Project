import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";

import { useAuth } from "../context/AuthContext";
import { getProfile } from "../firebase/profileRepo";
import { addWaterLog, deleteWaterLog, subscribeWaterByDate, WaterLogDoc } from "../firebase/waterRepo";
import { UserProfile } from "../types/models";

import { subscribeWaterReminder, saveWaterReminder, WaterReminderSetting } from "../firebase/waterReminderRepo";
import { cancelMany, scheduleWaterDailySlots } from "../services/waterReminder";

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
function timeToStr(d: Date) {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function strToTimeToday(s: string) {
  const [h, m] = s.split(":").map(Number);
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

export default function WaterScreen({ navigation }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;

  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const dateStr = toDateStr(date);

  const [logs, setLogs] = useState<WaterLogDoc[]>([]);

  // ===== Water Reminder =====
  const [remEnabled, setRemEnabled] = useState(false);
  const [intervalMin, setIntervalMin] = useState("60");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("22:00");
  const [scheduledIds, setScheduledIds] = useState<string[]>([]);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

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

  useEffect(() => {
    const unsub = subscribeWaterReminder(uid, (s) => {
      if (!s) return;
      setRemEnabled(!!s.enabled);
      setIntervalMin(String(s.intervalMin ?? 60));
      setStartTime(s.startTime ?? "08:00");
      setEndTime(s.endTime ?? "22:00");
      setScheduledIds(Array.isArray(s.scheduledIds) ? s.scheduledIds : []);
    });
    return unsub;
  }, [uid]);

  const goal = profile?.waterGoalMl ?? 2000;

  const total = useMemo(() => logs.reduce((sum, x) => sum + x.amountMl, 0), [logs]);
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

  const onSaveReminder = async () => {
    try {
      const n = Number(intervalMin);
      // if (!n || n < 15) {
      //   return Alert.alert("Lỗi", "Chu kỳ phải >= 15 phút để tránh spam thông báo.");
      // }

      // 1) xin quyền + hủy lịch cũ
      await Notifications.requestPermissionsAsync();
      await cancelMany(scheduledIds);

      // 2) schedule mới nếu bật
      let newIds: string[] = [];
      if (remEnabled) {
        newIds = await scheduleWaterDailySlots(n, startTime, endTime);
      }

      // 3) lưu Firestore
      const setting: WaterReminderSetting = {
        enabled: remEnabled,
        intervalMin: n,
        startTime,
        endTime,
        scheduledIds: newIds,
        updatedAt: Date.now(),
      };

      await saveWaterReminder(uid, setting);
      setScheduledIds(newIds);

      Alert.alert("OK", remEnabled ? "Đã bật nhắc uống nước ✅" : "Đã tắt nhắc uống nước ✅");
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được nhắc uống nước");
    }
  };

  const onTestNow = async () => {
    await Notifications.requestPermissionsAsync();
    await Notifications.scheduleNotificationAsync({
      content: { title: "💧 Test", body: "Thông báo test uống nước (3 giây)" },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
      },
    });
  };

  const dataForList = useMemo(() => [...logs].reverse(), [logs]);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <FlatList
          data={dataForList}
          keyExtractor={(x) => x.id}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          ListHeaderComponent={
            <View style={{ gap: 12 }}>
              {/* Title */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 22, fontWeight: "700" }}>Uống nước</Text>
                <Button title="Nhập" onPress={() => navigation.navigate("AddWater", { date: dateStr })} />
              </View>

              {/* Date */}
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

              {/* Progress */}
              <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }}>
                <Text style={{ fontWeight: "900" }}>Tiến trình hôm nay</Text>
                <Text>
                  {total} / {goal} ml ({percent.toFixed(0)}%)
                </Text>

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

              {/* Reminder */}
              <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 }}>
                <Text style={{ fontWeight: "900" }}>🔔 Nhắc uống nước</Text>
                <Text>Trạng thái: {remEnabled ? "Bật" : "Tắt"}</Text>

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Button title={remEnabled ? "Tắt nhắc" : "Bật nhắc"} onPress={() => setRemEnabled((v) => !v)} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button title="Test 3s" onPress={onTestNow} />
                  </View>
                </View>

                <Text style={{ fontWeight: "800" }}>Chu kỳ (phút)</Text>
                <TextInput
                  value={intervalMin}
                  onChangeText={setIntervalMin}
                  keyboardType="number-pad"
                  style={{ borderWidth: 1, borderRadius: 10, padding: 10 }}
                  placeholder="Ví dụ: 60"
                  returnKeyType="done"
                  blurOnSubmit
                  onSubmitEditing={Keyboard.dismiss}
                />

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => setShowStartPicker(true)}
                    style={{ flex: 1, borderWidth: 1, borderRadius: 10, padding: 10 }}
                  >
                    <Text style={{ fontWeight: "800" }}>Bắt đầu</Text>
                    <Text>{startTime}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setShowEndPicker(true)}
                    style={{ flex: 1, borderWidth: 1, borderRadius: 10, padding: 10 }}
                  >
                    <Text style={{ fontWeight: "800" }}>Kết thúc</Text>
                    <Text>{endTime}</Text>
                  </TouchableOpacity>
                </View>

                {showStartPicker && (
                  <DateTimePicker
                    value={strToTimeToday(startTime)}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event, selectedDate) => {
                      setShowStartPicker(false);
                      if (selectedDate) setStartTime(timeToStr(selectedDate));
                    }}
                  />
                )}

                {showEndPicker && (
                  <DateTimePicker
                    value={strToTimeToday(endTime)}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event, selectedDate) => {
                      setShowEndPicker(false);
                      if (selectedDate) setEndTime(timeToStr(selectedDate));
                    }}
                  />
                )}

                <Button title="Lưu nhắc" onPress={onSaveReminder} />
              </View>

              <Text style={{ fontWeight: "800" }}>Lịch sử</Text>
            </View>
          }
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
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}
