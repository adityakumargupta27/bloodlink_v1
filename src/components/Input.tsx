import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { Controller, Control } from "react-hook-form";
import { useTheme } from "@/hooks/useTheme";

type Props = TextInputProps & {
  control: Control<any>;
  name: string;
  label: string;
  rules?: object;
  error?: string;
};

export default function Input({ control, name, label, rules, error, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 }}>{label}</Text>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholderTextColor={colors.textMuted}
            style={{
              borderWidth: 1,
              borderColor: error ? colors.primary : colors.border,
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: colors.text,
              backgroundColor: colors.surface,
            }}
            {...rest}
          />
        )}
      />
      {error ? <Text style={{ color: colors.primary, fontSize: 12, marginTop: 4 }}>{error}</Text> : null}
    </View>
  );
}
