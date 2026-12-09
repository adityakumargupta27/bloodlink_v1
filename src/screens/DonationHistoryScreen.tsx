import { Alert } from "@/utils/alert";
import React, { useCallback, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl, Pressable, Linking } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "@/components/Card";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { listMyDonations, deleteDonation } from "@/services/donations";
import { Donation } from "@/types";

function fmt(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function DonationHistoryScreen() {
  const { session } = useAuth();
  const { colors } = useTheme();
  const [data, setData] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    if (!session?.user) return;
    try { setData(await listMyDonations(session.user.id)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [session?.user?.id]));

  const share = (d: Donation) => {
    const msg = `🩸 I donated blood${d.blood_group ? ` (${d.blood_group})` : ""}` +
      `${d.recipient_name ? ` to help ${d.recipient_name}` : ""}` +
      `${d.city ? ` in ${d.city}` : ""}. Save lives — donate today!`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`)
      .catch(() => Alert.alert("WhatsApp not available"));
  };

  const remove = (id: string) =>
    Alert.alert("Delete entry?", "Remove this donation from your history?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try { await deleteDonation(id); load(); } catch (e: any) { Alert.alert("Error", e.message); }
      }},
    ]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>
          🏆 Total donations: {data.length}
        </Text>
      </View>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={data}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: colors.textMuted, marginTop: 40 }}>
            No donations logged yet. Use the Donate button on a seeker or request.
          </Text>
        }
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>
                {item.recipient_name ?? "Anonymous recipient"}
              </Text>
              {item.blood_group ? (
                <Text style={{ color: colors.primary, fontWeight: "700" }}>{item.blood_group}</Text>
              ) : null}
            </View>
            {item.city ? <Text style={{ color: colors.textMuted, marginTop: 2 }}>{item.city}</Text> : null}
            <Text style={{ color: colors.textMuted, marginTop: 4, fontSize: 12 }}>{fmt(item.donated_at)}</Text>
            {item.note ? <Text style={{ color: colors.text, marginTop: 6 }}>📝 {item.note}</Text> : null}

            <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
              <Pressable
                onPress={() => share(item)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.primary }}
              >
                <Text style={{ color: colors.primaryText, fontWeight: "600" }}>Share on WhatsApp</Text>
              </Pressable>
              <Pressable
                onPress={() => remove(item.id)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.primary }}
              >
                <Text style={{ color: colors.primary, fontWeight: "600" }}>Delete</Text>
              </Pressable>
            </View>
          </Card>
        )}
      />
    </View>
  );
}
