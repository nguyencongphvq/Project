import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, Dimensions, FlatList, Text, TouchableOpacity, View } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { useAuth } from "../context/AuthContext";
import { deleteWeight, subscribeWeights, WeightDoc } from "../firebase/weightRepo";

export default function WeightScreen({ navigation }: any) {
  const { user } = useAuth();
  const uid = user?.uid!;
  const [weights, setWeights] = useState<WeightDoc[]>([]);

  useEffect(() => {
    const unsub = subscribeWeights(uid, setWeights);
    return unsub;
  }, [uid]);

  const chartData = useMemo(() => {
    const last = weights.slice(-14); // lấy 14 điểm gần nhất cho dễ nhìn
    const labels = last.map((x) => x.date.slice(5)); // MM-DD
    const data = last.map((x) => x.weightKg);
    return { labels, data };
  }, [weights]);

  const onDelete = (item: WeightDoc) => {
    Alert.alert("Xóa?", `Xóa cân nặng ngày ${item.date}?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteWeight(uid, item.id);
          } catch (e: any) {
            Alert.alert("Lỗi", e?.message ?? "Không xóa được");
          }
        },
      },
    ]);
  };

  const width = Dimensions.get("window").width - 32;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 22, fontWeight: "700" }}>Theo dõi cân nặng</Text>
        <Button title="Thêm" onPress={() => navigation.navigate("AddWeight")} />
      </View>

      <View style={{ borderWidth: 1, borderRadius: 12, padding: 10 }}>
        <Text style={{ fontWeight: "600", marginBottom: 8 }}>Biểu đồ (14 ngày gần nhất)</Text>

        {chartData.data.length >= 2 ? (
          <LineChart
            data={{
              labels: chartData.labels,
              datasets: [{ data: chartData.data }],
            }}
            width={width}
            height={220}
            yAxisSuffix="kg"
            chartConfig={{
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
              labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
              propsForDots: { r: "4" },
            }}
            bezier
            style={{ borderRadius: 12 }}
          />
        ) : (
          <Text>Chưa đủ dữ liệu để vẽ biểu đồ (cần ít nhất 2 lần ghi).</Text>
        )}
      </View>

      <Text style={{ fontWeight: "700" }}>Lịch sử</Text>

      <FlatList
        data={[...weights].reverse()} // mới nhất lên đầu
        keyExtractor={(item) => item.id}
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
              <Text style={{ fontWeight: "700" }}>{item.date}</Text>
              <Text>{item.weightKg} kg</Text>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("AddWeight", { editing: item })}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10 }}
              >
                <Text>Sửa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onDelete(item)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10 }}
              >
                <Text>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>Chưa có dữ liệu cân nặng.</Text>}
      />
    </View>
  );
}
