import { Alert } from "@/utils/alert";
import React, { useCallback, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import {
  listCamps,
  deleteCamp,
  getCampRegistrationCounts,
  getMyCampRegistrations,
  registerForCamp,
  unregisterFromCamp,
} from "@/services/camps";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { BloodCamp } from "@/types";

function formatDate(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });
}

export default function CampsScreen({ navigation }: any) {
  // const { session, isAdmin } = useAuth();
  const { session, isAdmin, refreshProfile } = useAuth();
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile])
  );
  const { colors } = useTheme();
  const [data, setData] = useState<BloodCamp[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      const camps = await listCamps();
      setData(camps);
      const ids = camps.map((c) => c.id);
      const [c, m] = await Promise.all([
        getCampRegistrationCounts(ids),
        session?.user ? getMyCampRegistrations(session.user.id) : Promise.resolve(new Set<string>()),
      ]);
      setCounts(c);
      setMine(m);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [session?.user?.id]));

  const confirmDelete = (id: string) =>
    Alert.alert("Delete camp?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          try { await deleteCamp(id); load(); }
          catch (e: any) { Alert.alert("Error", e.message); }
      }},
    ]);

  const toggleRegister = async (camp: BloodCamp) => {
    if (!session?.user) { Alert.alert("Sign in required"); return; }
    setBusyId(camp.id);
    try {
      if (mine.has(camp.id)) {
        await unregisterFromCamp(camp.id, session.user.id);
      } else {
        await registerForCamp(camp.id, session.user.id);
      }
      await load();
    } catch (e: any) { Alert.alert("Error", e.message); }
    finally { setBusyId(null); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {isAdmin && (
        <View style={{ padding: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border }}>
          <Button title="+ Add Blood Camp" onPress={() => navigation.navigate("AdminCamp", { camp: null })} />
        </View>
      )}
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 16 }}
          data={data}
          keyExtractor={(i) => i.id}
          refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          ListEmptyComponent={<Text style={{ textAlign: "center", color: colors.textMuted, marginTop: 40 }}>No camps scheduled.</Text>}
          renderItem={({ item }) => {
            const count = counts[item.id] ?? 0;
            const joined = mine.has(item.id);
            return (
              <Card>
                <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.name}</Text>
                {item.organizer ? <Text style={{ color: colors.textMuted, marginTop: 2 }}>by {item.organizer}</Text> : null}

                <View style={{ marginTop: 10 }}>
                  <Text style={{ color: colors.text }}>🟢 Starts: {formatDate(item.starts_at)}</Text>
                  {item.ends_at ? <Text style={{ color: colors.text, marginTop: 2 }}>🔴 Ends: {formatDate(item.ends_at)}</Text> : null}
                  <Text style={{ color: colors.text, marginTop: 4 }}>📍 {item.address}</Text>
                  <Text style={{ color: colors.text, marginTop: 2 }}>🏙 {item.city}</Text>
                  {item.contact_number ? <Text style={{ color: colors.text, marginTop: 2 }}>📞 {item.contact_number}</Text> : null}
                </View>

                {item.notes ? (
                  <View style={{ marginTop: 8, padding: 8, backgroundColor: colors.surface, borderRadius: 8 }}>
                    <Text style={{ color: colors.textMuted, fontWeight: "600" }}>📝 Notes</Text>
                    <Text style={{ color: colors.text, marginTop: 2 }}>{item.notes}</Text>
                  </View>
                ) : null}

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
                  <Text style={{ color: colors.text, fontWeight: "600" }}>
                    👥 {count} registered
                  </Text>
                  <Pressable
                    onPress={() => toggleRegister(item)}
                    disabled={busyId === item.id}
                    style={{
                      paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10,
                      backgroundColor: joined ? "transparent" : colors.primary,
                      borderWidth: joined ? 1 : 0, borderColor: colors.primary,
                      opacity: busyId === item.id ? 0.6 : 1,
                    }}
                  >
                    <Text style={{ color: joined ? colors.primary : colors.primaryText, fontWeight: "600" }}>
                      {joined ? "Registered ✓ Cancel" : "Register"}
                    </Text>
                  </Pressable>
                </View>

                {isAdmin && (
                  <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
                    <Pressable
                      onPress={() => navigation.navigate("AdminCamp", { camp: item })}
                      style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.primary }}
                    >
                      <Text style={{ color: colors.primaryText, fontWeight: "600" }}>Edit</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => confirmDelete(item.id)}
                      style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.primary }}
                    >
                      <Text style={{ color: colors.primary, fontWeight: "600" }}>Delete</Text>
                    </Pressable>
                  </View>
                )}
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}
