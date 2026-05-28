import React from "react";
import { View, ViewProps } from "react-native";
import { useTheme } from "@/hooks/useTheme";

export default function Card({ children, style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
