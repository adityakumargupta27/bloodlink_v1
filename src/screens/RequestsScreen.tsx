import React, { useCallback, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import DonateModal, { DonateTarget } from "@/components/DonateModal";
import { listRequests } from "@/services/requests";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { BloodRequest } from "@/types";

export default function RequestsScreen() {
  const { isDonor } = useAuth();
  const { colors } = useTheme();
  const [data, setData] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [target, setTarget] = useState<DonateTarget | null>(null);

  const load = async () => {
    try { setData(await listRequests()); }
    catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { setLoading(true); load(); }, []));

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={data}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        ListEmptyComponent={<Text style={{ textAlign: "center", color: colors.textMuted, marginTop: 40 }}>No requests yet.</Text>}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.patient_name}</Text>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>{item.blood_group}</Text>
            </View>
            <Text style={{ color: colors.textMuted, marginTop: 2 }}>{item.hospital_name} • {item.city}</Text>
            <Text style={{ color: colors.text, marginTop: 6 }}>📞 {item.contact_number}</Text>
            {isDonor && (
              <View style={{ marginTop: 12 }}>
                <Button
                  title="Donate 🩸"
                  onPress={() => setTarget({
                    request_id: item.id,
                    recipient_id: item.user_id,
                    recipient_name: item.patient_name,
                    blood_group: item.blood_group,
                    city: item.city,
                    contact_number: item.contact_number,
                  })}
                />
              </View>
            )}
          </Card>
        )}
      />
      <DonateModal visible={!!target} target={target} onClose={() => setTarget(null)} />
    </View>
  );
}
