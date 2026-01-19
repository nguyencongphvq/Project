import React, { useEffect, useMemo, useState } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { useAuth } from "../context/AuthContext";
import { getProfile, saveProfile } from "../firebase/profileRepo";
import { UserProfile } from "../types/models";
import { calcBMI, calcBMR, calcTDEE } from "../utils/health";
import { onSnapshot } from "firebase/firestore";
import { profileDoc } from "../firebase/paths";

const defaultProfile: UserProfile = {
  fullName: "",
  gender: "male",
  age: 20,
  heightCm: 170,
  weightKg: 60,
  activityLevel: "moderate",
  goalType: "maintain",
  goalWeightKg: 60,
  waterGoalMl: 2000,
  updatedAt: Date.now(),
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const uid = user?.uid!;

  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  const [editActivity, setEditActivity] = useState(false);
  const [editGoal, setEditGoal] = useState(false);

  const [draftActivity, setDraftActivity] = useState(profile.activityLevel);
  const [draftGoalType, setDraftGoalType] = useState(profile.goalType);
  const [draftGoalWeight, setDraftGoalWeight] = useState(String(profile.goalWeightKg));

  useEffect(() => {
    if (!uid) return;

    const unsub = onSnapshot(
      profileDoc(uid),
      (snap) => {
        const data = snap.data() as Partial<UserProfile> | undefined;
        setProfile({ ...defaultProfile, ...(data ?? {}) });
        setLoading(false);
      },
      (err) => {
        Alert.alert("Load profile failed", err?.message ?? "Error");
        setLoading(false);
      }
    );

    return () => unsub();
  }, [uid]);


  useEffect(() => {
    setDraftActivity(profile.activityLevel);
  }, [profile.activityLevel]);

  useEffect(() => {
    setDraftGoalType(profile.goalType);
    setDraftGoalWeight(String(profile.goalWeightKg));
  }, [profile.goalType, profile.goalWeightKg]);

  const bmi = useMemo(() => calcBMI(profile.weightKg, profile.heightCm), [profile.weightKg, profile.heightCm]);
  const bmr = useMemo(
    () => calcBMR(profile.gender, profile.weightKg, profile.heightCm, profile.age),
    [profile.gender, profile.weightKg, profile.heightCm, profile.age]
  );
  const tdee = useMemo(() => calcTDEE(bmr, profile.activityLevel), [bmr, profile.activityLevel]);

  const onSave = async () => {
    try {
      await saveProfile(uid, { ...profile, updatedAt: Date.now() });
      Alert.alert("OK", "Đã lưu hồ sơ");
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? "Error");
    }
  };

  if (loading) return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><Text>Loading...</Text></View>;

  return (
    <ScrollView style={{ flex: 1, padding: 16, gap: 12 }}
      showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Hồ sơ cá nhân</Text>

      {/* Họ tên */}
      <TextInput
        placeholder="Họ tên"
        value={profile.fullName}
        onChangeText={(v) => setProfile({ ...profile, fullName: v })}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />

      {/* Giới tính */}
      <Text style={{ fontWeight: "700" }}>Giới tính</Text>
      <View style={{ borderWidth: 1, borderRadius: 8, overflow: "hidden" }}>
        <Picker
          selectedValue={profile.gender}
          onValueChange={(v) => setProfile({ ...profile, gender: v })}
        >
          <Picker.Item label="Nam" value="male" />
          <Picker.Item label="Nữ" value="female" />
        </Picker>
      </View>

      {/* Tuổi / Chiều cao / Cân nặng */}
      <Text>Tuổi</Text>
      <TextInput
        placeholder="Tuổi"
        keyboardType="number-pad"
        value={String(profile.age)}
        onChangeText={(v) => setProfile({ ...profile, age: Number(v || 0) })}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />

      <Text>Chiều cao (cm)</Text>
      <TextInput
        placeholder="Chiều cao (cm)"
        // keyboardType="numeric"
        value={String(profile.heightCm)}
        onChangeText={(v) => setProfile({ ...profile, heightCm: Number(v || 0) })}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />
       <Text>Cân nặng hiện tại (kg)</Text>
      <TextInput
        placeholder="Cân nặng hiện tại (kg)"
        keyboardType="numeric"
        value={String(profile.weightKg)}
        editable={false}
        onChangeText={(v) => setProfile({ ...profile, weightKg: Number(v || 0) })}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />

      <Text style={{ fontWeight: "700" }}>Mức độ hoạt động</Text>
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 }}>
        {!editActivity ? (
          <>
            <Text>
              {profile.activityLevel === "low"
                ? "Ít vận động"
                : profile.activityLevel === "moderate"
                ? "Trung bình"
                : "Năng động"
              }
            </Text>

            <Button title="Sửa" onPress={() => setEditActivity(true)} />
          </>
        ) : (
        <>
          <View style={{ borderWidth: 1, borderRadius: 8, overflow: "hidden" }}>
            <Picker
              selectedValue={draftActivity}
              onValueChange={(v) => setDraftActivity(v)}>
              <Picker.Item label="Ít vận động" value="low" />
              <Picker.Item label="Trung bình" value="moderate" />
              <Picker.Item label="Năng động" value="high" />
            </Picker>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button
                title="Hủy"
                onPress={() => {
                  setDraftActivity(profile.activityLevel);
                  setEditActivity(false);
                }}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Button
                title="Lưu"
                onPress={() => {
                  setProfile({ ...profile, activityLevel: draftActivity });
                  setEditActivity(false);
                }}
              />
            </View>
          </View>
        </>
        )}
      </View>


      <Text style={{ fontWeight: "700" }}>Mục tiêu</Text>
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 10 }}>
        {!editGoal ? (
          <>
            <Text>
              {profile.goalType === "lose"
              ? "Giảm cân"
              : profile.goalType === "gain"
              ? "Tăng cân"
              : "Duy trì"}
              {"  "}•  Mục tiêu: {profile.goalWeightKg} kg
            </Text>

            <Button title="Sửa" onPress={() => setEditGoal(true)} />
          </>
          ) : (
          <>
            <View style={{ borderWidth: 1, borderRadius: 8, overflow: "hidden" }}>
              <Picker
                selectedValue={draftGoalType}
                onValueChange={(v) => setDraftGoalType(v)}>
                <Picker.Item label="Giảm cân" value="lose" />
                <Picker.Item label="Tăng cân" value="gain" />
                <Picker.Item label="Duy trì" value="maintain" />
              </Picker>
            </View>

            <TextInput
              placeholder="Cân nặng mục tiêu (kg)"
              keyboardType="numeric"
              value={draftGoalWeight}
              onChangeText={setDraftGoalWeight}
              style={{ borderWidth: 1, padding: 12, borderRadius: 10 }}
            />

            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title="Hủy"
                  onPress={() => {
                  setDraftGoalType(profile.goalType);
                  setDraftGoalWeight(String(profile.goalWeightKg));
                  setEditGoal(false);
                  }}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Button
                  title="Lưu"
                  onPress={() => {
                  const gw = Number(draftGoalWeight);
                  if (!gw || gw <= 0) return Alert.alert("Lỗi", "Cân nặng mục tiêu không hợp lệ.");

                  setProfile({
                  ...profile,
                  goalType: draftGoalType,
                  goalWeightKg: gw,
                  });
                  setEditGoal(false);
                  }}
               />
             </View>
            </View>
         </>
        )}
      </View>

      
      

      {/* Mục tiêu nước uống (ml/ngày) */}
      <Text style={{ fontWeight: "700" }}>Mục tiêu nước uống (ml/ngày)</Text>
      <TextInput
        placeholder="Mục tiêu nước uống (ml/ngày)"
        keyboardType="number-pad"
        value={String(profile.waterGoalMl)}
        onChangeText={(v) => setProfile({ ...profile, waterGoalMl: Number(v || 0) })}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />

      {/* Hiển thị kết quả tính */}
      <Text style={{ fontWeight: "700" }}>Kết quả tính toán tự động</Text>
      <View style={{ borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 }}>
        <Text style={{ fontWeight: "900" }}>Tính toán tự động</Text>
        <Text>BMI: {bmi ? bmi.toFixed(1) : "-"}</Text>
        <Text>BMR: {bmr ? bmr.toFixed(0) : "-"} kcal/ngày</Text>
        <Text>TDEE: {tdee ? tdee.toFixed(0) : "-"} kcal/ngày</Text>
      </View>

      <Button title="Lưu hồ sơ" onPress={onSave} />
      <Button title="Đăng xuất" onPress={logout} />
    </ScrollView>
  );
}
