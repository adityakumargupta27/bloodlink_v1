import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { useForm } from "react-hook-form";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { supabase } from "@/supabase/client";
import { emailRule, passwordRule, phoneRule, required } from "@/utils/validators";
import { UserRole } from "@/types";
import { useTheme } from "@/hooks/useTheme";

type Form = {
  full_name: string;
  email: string;
  password: string;
  blood_group: string;
  phone: string;
  city: string;
};

export default function RegisterScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { control, handleSubmit, formState: { errors } } = useForm<Form>();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<UserRole>("donor");

  const onSubmit = async (data: Form) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name,
            blood_group: data.blood_group,
            phone: data.phone,
            city: data.city,
            role,
          },
        },
      });
      if (error) throw error;
      Alert.alert("Success", "Account created. Please log in.");
      navigation.navigate("Login");
    } catch (e: any) {
      Alert.alert("Registration failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 24 }}>
        <Text style={{ fontSize: 24, fontWeight: "800", color: colors.primary, marginBottom: 16 }}>Create account</Text>

        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 8 }}>I am a</Text>
        <View style={{ flexDirection: "row", marginBottom: 16 }}>
          {(["donor", "seeker"] as UserRole[]).map((r, idx) => {
            const active = role === r;
            return (
              <Pressable
                key={r}
                onPress={() => setRole(r)}
                style={{
                  flex: 1,
                  marginRight: idx === 0 ? 8 : 0,
                  paddingVertical: 14,
                  borderRadius: 12,
                  alignItems: "center",
                  borderWidth: 1,
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.primaryText : colors.text, fontWeight: "700", fontSize: 15 }}>
                  {r === "donor" ? "🩸 Donor" : "🆘 Seeker"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Input control={control} name="full_name" label="Full Name" rules={required("Full name")} error={errors.full_name?.message} />
        <Input control={control} name="email" label="Email" keyboardType="email-address" autoCapitalize="none" rules={emailRule} error={errors.email?.message} />
        <Input control={control} name="password" label="Password" secureTextEntry rules={passwordRule} error={errors.password?.message} />
        <Input control={control} name="blood_group" label="Blood Group (e.g. O+)" rules={required("Blood group")} error={errors.blood_group?.message} />
        <Input control={control} name="phone" label="Phone" keyboardType="phone-pad" rules={phoneRule} error={errors.phone?.message} />
        <Input control={control} name="city" label="City" rules={required("City")} error={errors.city?.message} />
        <View style={{ marginTop: 8 }}>
          <Button title="Register" onPress={handleSubmit(onSubmit)} loading={loading} />
        </View>
      </View>
    </ScrollView>
  );
}
