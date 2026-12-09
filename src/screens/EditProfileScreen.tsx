import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { useForm } from "react-hook-form";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { upsertProfile } from "@/services/users";
import { phoneRule, required } from "@/utils/validators";
import { UserProfile } from "@/types";

export default function EditProfileScreen({ route, navigation }: any) {
  const { session, refreshProfile } = useAuth();
  const { colors } = useTheme();
  const profile: UserProfile | null = route.params?.profile ?? null;
  const { control, handleSubmit, formState: { errors } } = useForm<UserProfile>({
    defaultValues: profile ?? undefined,
  });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: UserProfile) => {
    if (!session?.user) return;
    setLoading(true);
    try {
      await upsertProfile({ ...data, id: session.user.id, email: session.user.email ?? data.email });
      await refreshProfile();
      Alert.alert("Saved", "Profile updated");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 24 }}>
        <Text style={{ fontSize: 24, fontWeight: "800", color: colors.primary, marginBottom: 16 }}>Edit Profile</Text>
        <Input control={control} name="full_name" label="Full Name" rules={required("Full name")} error={errors.full_name?.message} />
        <Input control={control} name="blood_group" label="Blood Group" rules={required("Blood group")} error={errors.blood_group?.message} />
        <Input control={control} name="phone" label="Phone" keyboardType="phone-pad" rules={phoneRule} error={errors.phone?.message} />
        <Input control={control} name="city" label="City" rules={required("City")} error={errors.city?.message} />
        <View style={{ marginTop: 8 }}>
          <Button title="Save" onPress={handleSubmit(onSubmit)} loading={loading} />
        </View>
      </View>
    </ScrollView>
  );
}
