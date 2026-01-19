import React, { useEffect, useState } from "react";
import { Alert, Button, ScrollView, Text, TextInput, View } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";

import { useAuth } from "../context/AuthContext";
import { addDiary, deleteDiary, getDiaryById, updateDiary } from "../firebase/diaryRepo";
import { Mood } from "../types/models";
import { Picker } from "@react-native-picker/picker";

export default function AddDiaryScreen() {
  const { user } = useAuth();
  const uid = user?.uid!;
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { date, id } = route.params as { date: string; id?: string | null };

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<Mood>("normal");
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    (async () => {
      if (!id) return;
      try {
        const doc = await getDiaryById(uid, id);
        if (doc) {
          setTitle(doc.title ?? "");
          setContent(doc.content ?? "");
          setMood((doc.mood as Mood) ?? "normal");
        }
      } catch (e: any) {
        Alert.alert("Lỗi", e?.message ?? "Không load được nhật ký");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, uid]);

  const onSave = async () => {
    if (!content.trim()) return Alert.alert("Thiếu nội dung", "Bạn hãy nhập nội dung nhật ký.");

    const now = Date.now();
    try {
      if (id) {
        await updateDiary(uid, id, { title, content, mood, updatedAt: now });
      } else {
        await addDiary(uid, { date, title, content, mood, createdAt: now, updatedAt: now });
      }
      Alert.alert("OK", "Đã lưu nhật ký");
      nav.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không lưu được nhật ký");
    }
  };

  const onDelete = async () => {
    if (!id) return;
    try {
      await deleteDiary(uid, id);
      Alert.alert("OK", "Đã xoá nhật ký");
      nav.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message ?? "Không xoá được nhật ký");
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <Text style={{ fontSize: 20, fontWeight: "800" }}>
        {id ? "Sửa nhật ký" : "Viết nhật ký"} • {date}
      </Text>

      <TextInput
        placeholder="Tiêu đề (tuỳ chọn)"
        value={title}
        onChangeText={setTitle}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />

      <Text style={{ fontWeight: "800" }}>Tâm trạng</Text>
      <View style={{ borderWidth: 1, borderRadius: 10, overflow: "hidden" }}>
        <Picker selectedValue={mood} onValueChange={(v) => setMood(v)}>
          <Picker.Item label="Khoẻ" value="strong" />
          <Picker.Item label="Bình thường" value="normal" />
          <Picker.Item label="Mệt" value="tired" />
          <Picker.Item label="Căng thẳng" value="stress" />
        </Picker>
      </View>

      <TextInput
        placeholder="Nội dung..."
        value={content}
        onChangeText={setContent}
        multiline
        style={{ borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 180, textAlignVertical: "top" }}
      />

      <Button title="Lưu" onPress={onSave} />
      {id ? <Button title="Xoá" onPress={onDelete} /> : null}
      {loading ? <Text style={{ color: "#777" }}>Loading...</Text> : null}
    </ScrollView>
  );
}
