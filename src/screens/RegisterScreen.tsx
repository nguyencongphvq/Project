import React, { useState } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebase";

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const onRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), pass);
    } catch (e: any) {
      Alert.alert("Register failed", e?.message ?? "Error");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Tạo tài khoản</Text>

      <TextInput placeholder="Email" value={email} onChangeText={setEmail}
        autoCapitalize="none" style={{ borderWidth: 1, padding: 12, borderRadius: 8 }} />

      <TextInput placeholder="Mật khẩu (>= 6 ký tự)" value={pass} onChangeText={setPass}
        secureTextEntry style={{ borderWidth: 1, padding: 12, borderRadius: 8 }} />

      <Button title="Đăng ký" onPress={onRegister} />
      <Button title="Quay lại đăng nhập" onPress={() => navigation.goBack()} />
    </View>
  );
}
