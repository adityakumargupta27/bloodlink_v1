import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { useForm } from "react-hook-form";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { createRequest } from "@/services/requests";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { phoneRule, required } from "@/utils/validators";

type Form = {
  patient_name: string;
  blood_group: string;
  hospital_name: string;
  city: string;
  contact_number: string;
};

export default function CreateRequestScreen({ navigation }: any) {
  const { session } = useAuth();
  const { colors } = useTheme();
  const { control, handleSubmit, formState: { errors } } = useForm<Form>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: Form) => {
    if (!session?.user) return;
    setLoading(true);
    try {
      await createRequest({ ...data, user_id: session.user.id });
      Alert.alert("Success", "Request created");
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
        <Text style={{ fontSize: 24, fontWeight: "800", color: colors.primary, marginBottom: 16 }}>New Blood Request</Text>
        <Input control={control} name="patient_name" label="Patient Name" rules={required("Patient name")} error={errors.patient_name?.message} />
        <Input control={control} name="blood_group" label="Blood Group" rules={required("Blood group")} error={errors.blood_group?.message} />
        <Input control={control} name="hospital_name" label="Hospital" rules={required("Hospital")} error={errors.hospital_name?.message} />
        <Input control={control} name="city" label="City" rules={required("City")} error={errors.city?.message} />
        <Input control={control} name="contact_number" label="Contact Number" keyboardType="phone-pad" rules={phoneRule} error={errors.contact_number?.message} />
        <View style={{ marginTop: 8 }}>
          <Button title="Submit Request" onPress={handleSubmit(onSubmit)} loading={loading} />
        </View>
      </View>
    </ScrollView>
  );
}
