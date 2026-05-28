import React from "react";
import { View, Text, ScrollView } from "react-native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";

export default function HomeScreen({ navigation }: any) {
  const { colors } = useTheme();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: "800", color: colors.primary, marginBottom: 6 }}>Welcome 🩸</Text>
        <Text style={{ color: colors.textMuted, marginBottom: 14 }}>Donate blood. Save lives.</Text>

        <Card>
          <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 }}>Need blood urgently?</Text>
          <Text style={{ color: colors.textMuted, marginBottom: 10 }}>Post a request and reach donors in your city.</Text>
          <Button title="Create Blood Request" onPress={() => navigation.navigate("CreateRequest")} />
        </Card>

        <Card>
          <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 }}>Browse Requests</Text>
          <Text style={{ color: colors.textMuted, marginBottom: 10 }}>See active blood requests near you.</Text>
          <Button title="View Requests" variant="outline" onPress={() => navigation.navigate("Requests")} />
        </Card>

        <Card>
          <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 }}>Find Donors</Text>
          <Text style={{ color: colors.textMuted, marginBottom: 10 }}>Browse registered donors by blood group.</Text>
          <Button title="View Donors" variant="outline" onPress={() => navigation.navigate("Donors")} />
        </Card>
      </View>
    </ScrollView>
  );
}
