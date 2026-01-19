import React, { useMemo, useState } from "react";
import { Alert, Button, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { useAuth } from "../context/AuthContext";
import { subscribeRecentDiary, DiaryDoc } from "../firebase/diaryRepo";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebase"; // sửa đúng path db

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DiaryScreen() {
  const { user } = useAuth();
  const uid = user?.uid!;
  const nav = useNavigation<any>();
  const today = toDateStr(new Date());

  const [rows, setRows] = useState<DiaryDoc[]>([]);
  const [remEnabled, setRemEnabled] = useState(false);
  const [remHour, setRemHour] = useState(21);
  const [remMinute, setRemMinute] = useState(0);
  const [remId, setRemId] = useState<string | null>(null);

  const todayEntry = useMemo(() => rows.find((x) => x.date === today), [rows, today]);

  useFocusEffect(
    React.useCallback(() => {
      if (!uid) return;

      const unsubDiary = subscribeRecentDiary(uid, 30, setRows);

      // load reminder setting realtime
      const userRef = doc(db, "users", uid);
      const unsubUser = onSnapshot(userRef, (snap) => {
        const r = (snap.data() as any)?.diaryReminder;
        if (r) {
          setRemEnabled(!!r.enabled);
          setRemHour(Number(r.hour ?? 21));
          setRemMinute(Number(r.minute ?? 0));
          setRemId(r.scheduledId ?? null);
        }
      });

      return () => {
        unsubDiary();
        unsubUser();
      };
    }, [uid])
  );

  const openToday = () => {
    nav.navigate("AddDiary", { date: today, id: todayEntry?.id ?? null });
  };


  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <Text style={{ fontSize: 22, fontWeight: "800" }}>📔 Nhật ký</Text>

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 }}>
        <Text style={{ fontWeight: "900" }}>Hôm nay ({today})</Text>
        <Text numberOfLines={3} style={{ color: "#555" }}>
          {todayEntry ? todayEntry.content : "Chưa có nhật ký hôm nay."}
        </Text>
        <Button title={todayEntry ? "Sửa nhật ký hôm nay" : "Viết nhật ký hôm nay"} onPress={openToday} />
      </View>
    </ScrollView>
  );
}
