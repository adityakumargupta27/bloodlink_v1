import React, { useEffect, useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { BLOOD_GROUPS } from "@/types";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  bloodGroup?: string;
  city?: string;
  onBloodGroup: (g?: string) => void;
  onCity: (c: string) => void;
};

export default function FilterBar({ bloodGroup, city, onBloodGroup, onCity }: Props) {
  const { colors } = useTheme();
  const [localCity, setLocalCity] = useState(city ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      if (localCity !== (city ?? "")) onCity(localCity);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCity]);

  const chips = [undefined, ...BLOOD_GROUPS];

  return (
    <View style={{ backgroundColor: colors.surface, padding: 12, borderBottomWidth: 1, borderColor: colors.border }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <TextInput
          placeholder="Search city..."
          placeholderTextColor={colors.textMuted}
          value={localCity}
          onChangeText={setLocalCity}
          style={{
            flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
            paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.surface, color: colors.text,
          }}
        />
        {localCity ? (
          <Pressable onPress={() => setLocalCity("")} style={{ marginLeft: 8, paddingHorizontal: 10, paddingVertical: 8 }}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
        {chips.map((g) => {
          const active = (g ?? null) === (bloodGroup ?? null);
          const label = g ?? "All";
          return (
            <View key={label} style={{ width: "25%", paddingHorizontal: 4, marginBottom: 8 }}>
              <Pressable
                onPress={() => onBloodGroup(g)}
                style={{
                  alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 12,
                  borderWidth: 1,
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.primaryText : colors.text, fontWeight: "700" }}>{label}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
