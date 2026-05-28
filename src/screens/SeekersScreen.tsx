import React, { useCallback, useMemo, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import FilterBar from "@/components/FilterBar";
import DonateModal, { DonateTarget } from "@/components/DonateModal";
import { listSeekers } from "@/services/users";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { UserProfile } from "@/types";

export default function SeekersScreen() {
  const { isDonor } = useAuth();
  const { colors } = useTheme();
  const [all, setAll] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bloodGroup, setBloodGroup] = useState<string | undefined>();
  const [city, setCity] = useState<string>("");
  const [target, setTarget] = useState<DonateTarget | null>(null);

  const load = async () => {
    try { setAll(await listSeekers({})); }
    catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { setLoading(true); load(); }, []));

  const data = useMemo(() => {
    const c = city.trim().toLowerCase();
    return all.filter((u) =>
      (!bloodGroup || u.blood_group === bloodGroup) &&
      (!c || (u.city ?? "").toLowerCase().includes(c))
    );
  }, [all, bloodGroup, city]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FilterBar bloodGroup={bloodGroup} city={city} onBloodGroup={setBloodGroup} onCity={setCity} />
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
          ListEmptyComponent={<Text style={{ textAlign: "center", color: colors.textMuted, marginTop: 40 }}>No seekers found.</Text>}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.full_name}</Text>
                <Text style={{ color: colors.primary, fontWeight: "700" }}>Needs {item.blood_group}</Text>
              </View>
              <Text style={{ color: colors.textMuted, marginTop: 2 }}>{item.city}</Text>
              <Text style={{ color: colors.text, marginTop: 6 }}>📞 {item.phone}</Text>
              {isDonor && (
                <View style={{ marginTop: 12 }}>
                  <Button
                    title="Donate 🩸"
                    onPress={() => setTarget({
                      recipient_id: item.id,
                      recipient_name: item.full_name,
                      blood_group: item.blood_group,
                      city: item.city,
                      contact_number: item.phone,
                    })}
                  />
                </View>
              )}
            </Card>
          )}
        />
      )}
      <DonateModal visible={!!target} target={target} onClose={() => setTarget(null)} />
    </View>
  );
}
