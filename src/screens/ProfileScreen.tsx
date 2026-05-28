import React, { useCallback, useState } from "react";
import { View, Text, ActivityIndicator, ScrollView, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme, ThemeMode } from "@/hooks/useTheme";
import { getProfile } from "@/services/users";
import { UserProfile } from "@/types";

export default function ProfileScreen({ navigation }: any) {
  const { session, signOut, isDonor, isAdmin } = useAuth();
  const { colors, mode, setMode } = useTheme();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    (async () => {
      if (!session?.user) return;
      setLoading(true);
      try { setProfile(await getProfile(session.user.id)); }
      finally { setLoading(false); }
    })();
  }, [session?.user?.id]));

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const ModeBtn = ({ m, label }: { m: ThemeMode; label: string }) => {
    const active = mode === m;
    return (
      <Pressable
        onPress={() => setMode(m)}
        style={{
          flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center",
          backgroundColor: active ? colors.primary : "transparent",
          borderWidth: 1, borderColor: active ? colors.primary : colors.border,
        }}
      >
        <Text style={{ color: active ? colors.primaryText : colors.text, fontWeight: "600" }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 16 }}>
        <Card>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: "700" }}>
            {profile?.full_name ?? "Your Profile"}
          </Text>
          <Text style={{ color: colors.textMuted, marginTop: 2 }}>{profile?.email}</Text>
          {profile?.role ? (
            <Text style={{ color: colors.primary, marginTop: 4, fontWeight: "600" }}>
              {profile.role.toUpperCase()}
            </Text>
          ) : null}
          <View style={{ marginTop: 12 }}>
            <Text style={{ color: colors.text }}>🩸 Blood Group: {profile?.blood_group ?? "-"}</Text>
            <Text style={{ color: colors.text, marginTop: 2 }}>📞 Phone: {profile?.phone ?? "-"}</Text>
            <Text style={{ color: colors.text, marginTop: 2 }}>📍 City: {profile?.city ?? "-"}</Text>
          </View>
        </Card>

        <Card>
          <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 10 }}>Appearance</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <ModeBtn m="light" label="Light" />
            <ModeBtn m="dark" label="Dark" />
            <ModeBtn m="system" label="System" />
          </View>
        </Card>

        <Button title="Edit Profile" onPress={() => navigation.navigate("EditProfile", { profile })} />
        <View style={{ height: 10 }} />
        {(isDonor || isAdmin) && (
          <>
            <Button title="🏆 My Donation History" variant="outline" onPress={() => navigation.navigate("DonationHistory")} />
            <View style={{ height: 10 }} />
          </>
        )}
        <Button title="Logout" variant="outline" onPress={signOut} />
      </View>
    </ScrollView>
  );
}
