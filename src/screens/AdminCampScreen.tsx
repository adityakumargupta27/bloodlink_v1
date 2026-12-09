import { Alert } from "@/utils/alert";
import React, { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { useForm } from "react-hook-form";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { createCamp, updateCamp } from "@/services/camps";
import { required } from "@/utils/validators";
import { useTheme } from "@/hooks/useTheme";
import { BloodCamp } from "@/types";

type Form = {
  name: string;
  organizer: string;
  address: string;
  city: string;
  starts_at: string;
  ends_at: string;
  contact_number: string;
  notes: string;
};

export default function AdminCampScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const camp: BloodCamp | null = route.params?.camp ?? null;
  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    defaultValues: camp
      ? {
          name: camp.name,
          organizer: camp.organizer ?? "",
          address: camp.address,
          city: camp.city,
          starts_at: camp.starts_at,
          ends_at: camp.ends_at ?? "",
          contact_number: camp.contact_number ?? "",
          notes: camp.notes ?? "",
        }
      : undefined,
  });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: Form) => {
    setLoading(true);
    try {
      const startDate = new Date(data.starts_at);
      if (isNaN(startDate.getTime())) throw new Error("Invalid start date. Use YYYY-MM-DD HH:mm");
      const endDate = data.ends_at ? new Date(data.ends_at) : null;
      if (endDate && isNaN(endDate.getTime())) throw new Error("Invalid end date. Use YYYY-MM-DD HH:mm");

      const payload = {
        name: data.name,
        organizer: data.organizer || null,
        address: data.address,
        city: data.city,
        starts_at: startDate.toISOString(),
        ends_at: endDate ? endDate.toISOString() : null,
        contact_number: data.contact_number || null,
        notes: data.notes || null,
      };
      if (camp) await updateCamp(camp.id, payload);
      else await createCamp(payload);
      Alert.alert("Saved", camp ? "Camp updated" : "Camp created");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Could not save camp");
    } finally { setLoading(false); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 24 }}>
        <Text style={{ fontSize: 24, fontWeight: "800", color: colors.primary, marginBottom: 16 }}>
          {camp ? "Edit Camp" : "New Blood Camp"}
        </Text>
        <Input control={control} name="name" label="Camp Name" rules={required("Name")} error={errors.name?.message} />
        <Input control={control} name="organizer" label="Organizer (optional)" />
        <Input control={control} name="address" label="Address" rules={required("Address")} error={errors.address?.message} />
        <Input control={control} name="city" label="City" rules={required("City")} error={errors.city?.message} />
        <Input control={control} name="starts_at" label="Starts at (YYYY-MM-DD HH:mm)" rules={required("Start time")} error={errors.starts_at?.message} />
        <Input control={control} name="ends_at" label="Ends at (optional)" />
        <Input control={control} name="contact_number" label="Contact (optional)" keyboardType="phone-pad" />
        <Input control={control} name="notes" label="Notes (optional)" multiline />
        <View style={{ marginTop: 8 }}>
          <Button title={camp ? "Save Changes" : "Create Camp"} onPress={handleSubmit(onSubmit)} loading={loading} />
        </View>
      </View>
    </ScrollView>
  );
}
