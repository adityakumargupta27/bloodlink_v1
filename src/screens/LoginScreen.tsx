import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { View, Text, KeyboardAvoidingView, Platform } from "react-native";
import { useForm } from "react-hook-form";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { supabase } from "@/supabase/client";
import { emailRule, passwordRule } from "@/utils/validators";
import { useTheme } from "@/hooks/useTheme";

type Form = { email: string; password: string };

export default function LoginScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { control, handleSubmit, formState: { errors } } = useForm<Form>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: Form) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(data);
    setLoading(false);
    if (error) Alert.alert("Login failed", error.message);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.primary, marginBottom: 4 }}>Welcome back</Text>
        <Text style={{ color: colors.textMuted, marginBottom: 20 }}>Sign in to continue</Text>

        <Input control={control} name="email" label="Email" keyboardType="email-address" autoCapitalize="none" rules={emailRule} error={errors.email?.message} />
        <Input control={control} name="password" label="Password" secureTextEntry rules={passwordRule} error={errors.password?.message} />

        <View style={{ marginTop: 8 }}>
          <Button title="Login" onPress={handleSubmit(onSubmit)} loading={loading} />
        </View>
        <View style={{ marginTop: 10 }}>
          <Button title="Create an account" variant="outline" onPress={() => navigation.navigate("Register")} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
