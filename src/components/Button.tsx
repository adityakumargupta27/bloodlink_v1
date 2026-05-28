import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  variant?: "primary" | "outline" | "ghost";
  disabled?: boolean;
};

export default function Button({ title, onPress, loading, variant = "primary", disabled }: Props) {
  const { colors } = useTheme();
  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";

  const bg = isPrimary ? colors.primary : "transparent";
  const borderColor = isOutline ? colors.primary : "transparent";
  const textColor = isPrimary ? colors.primaryText : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={{
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: bg,
        borderWidth: isOutline ? 1 : 0,
        borderColor,
        opacity: disabled || loading ? 0.6 : 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.primaryText : colors.primary} />
      ) : (
        <Text style={{ color: textColor, fontWeight: "600" }}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Row({ children, gap = 8 }: { children: React.ReactNode; gap?: number }) {
  return <View style={{ flexDirection: "row", gap }}>{children}</View>;
}
