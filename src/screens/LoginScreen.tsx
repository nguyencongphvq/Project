import React, { useState } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebase";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const onLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch (e: any) {
      Alert.alert("Login failed", e?.message ?? "Error");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Đăng nhập</Text>

      <TextInput placeholder="Email" value={email} onChangeText={setEmail}
        autoCapitalize="none" style={{ borderWidth: 1, padding: 12, borderRadius: 8 }} />

      <TextInput placeholder="Mật khẩu" value={pass} onChangeText={setPass}
        secureTextEntry style={{ borderWidth: 1, padding: 12, borderRadius: 8 }} />

      <Button title="Đăng nhập" onPress={onLogin} />
      <Button title="Tạo tài khoản" onPress={() => navigation.navigate("Register")} />
    </View>
  );
}
