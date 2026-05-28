import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/hooks/useTheme";

export default function SplashScreen({ navigation }: any) {
  const { colors } = useTheme();
  useEffect(() => {
    const t = setTimeout(() => navigation.replace("Login"), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: "#FFFFFF", fontSize: 32, fontWeight: "800" }}>🩸 Blood Donation</Text>
      <Text style={{ color: "rgba(255,255,255,0.8)", marginTop: 8 }}>Save lives, one drop at a time</Text>
    </View>
  );
}
