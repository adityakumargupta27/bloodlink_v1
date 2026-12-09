import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { Controller, Control, FieldValues, Path } from "react-hook-form";
import { useTheme } from "@/hooks/useTheme";

type Props<T extends FieldValues> = TextInputProps & {
  control: Control<T>;
  name: Path<T>;
  label: string;
  rules?: object;
  error?: string;
};

export default function Input<T extends FieldValues>({ control, name, label, rules, error, ...rest }: Props<T>) {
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
            accessibilityLabel={label}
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
