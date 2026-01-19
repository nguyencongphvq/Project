import React, { useMemo, useState } from "react";
import { Button, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";

import { useAuth } from "../context/AuthContext";
import { subscribeHeartRateRange, HeartRateDocType } from "../firebase/heartRateRepo";

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export default function HeartRateScreen() {
  const { user } = useAuth();
  const uid = user?.uid!;
  const nav = useNavigation<any>();

  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [rows, setRows] = useState<HeartRateDocType[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      if (!uid) return;

      const to = new Date();
      const from = addDays(to, -(days - 1));

      const unsub = subscribeHeartRateRange(uid, toDateStr(from), toDateStr(to), setRows);
      return () => unsub();
    }, [uid, days])
  );

  const chartData = useMemo(() => {
    // tạo trục ngày đủ số lượng (kể cả ngày không có data)
    const to = new Date();
    const from = addDays(to, -(days - 1));
    const labels: string[] = [];
    const values: number[] = [];

    const map = new Map<string, number>();
    // nếu 1 ngày nhiều log -> lấy trung bình (bạn có thể đổi lấy max/min)
    const group = new Map<string, number[]>();
    rows.forEach((r) => {
      const arr = group.get(r.date) ?? [];
      arr.push(r.bpm);
      group.set(r.date, arr);
    });
    group.forEach((arr, date) => {
      const avg = arr.reduce((s, x) => s + x, 0) / arr.length;
      map.set(date, Math.round(avg));
    });

    for (let i = 0; i < days; i++) {
      const d = addDays(from, i);
      const ds = toDateStr(d);
      labels.push(ds.slice(5)); // MM-DD
      values.push(map.get(ds) ?? 0);
    }

    return { labels, values };
  }, [rows, days]);

  const avg = useMemo(() => {
    const v = chartData.values.filter((x) => x > 0);
    if (v.length === 0) return 0;
    return Math.round(v.reduce((s, x) => s + x, 0) / v.length);
  }, [chartData.values]);

  const status = useMemo(() => {
    if (!avg) return "Chưa có dữ liệu";
    if (avg < 60) return "Thấp (có thể do nghỉ ngơi/tập luyện)"; // chỉ gợi ý chung
    if (avg <= 100) return "Bình thường";
    return "Cao (cần theo dõi thêm)";
  }, [avg]);

  const width = Dimensions.get("window").width - 32;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <Text style={{ fontSize: 22, fontWeight: "800" }}>❤️ Nhịp tim</Text>

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "900" }}>Tổng quan</Text>
        <Text>Trung bình: {avg ? `${avg} bpm` : "-"}</Text>
        <Text>Đánh giá: {status}</Text>
      </View>

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12 }}>
        <Text style={{ fontWeight: "900", marginBottom: 10 }}>Biểu đồ (bpm theo ngày)</Text>

        <LineChart
          data={{
            labels: chartData.labels,
            datasets: [{ data: chartData.values.map((x) => (x === 0 ? 0 : x)) }],
          }}
          width={width}
          height={220}
          yAxisSuffix=""
          withDots
          withInnerLines
          chartConfig={{
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            decimalPlaces: 0,
            color: () => "#111",
            labelColor: () => "#666",
            propsForBackgroundLines: { stroke: "#eee" },
          }}
          bezier
          style={{ borderRadius: 12 }}
        />

        <Text style={{ color: "#777", marginTop: 8 }}>
          Ngày không có dữ liệu sẽ hiển thị 0 (bạn có thể đổi thành “bỏ qua” nếu muốn).
        </Text>
      </View>

      <Button title="+   Nhập nhịp tim" onPress={() => nav.navigate("AddHeartRate")} />
    </ScrollView>
  );
}
