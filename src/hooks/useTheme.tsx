import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

export type ThemeMode = "light" | "dark" | "system";
export type Theme = "light" | "dark";

type Ctx = {
  mode: ThemeMode;
  theme: Theme;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
  colors: typeof palettes.light;
};

const palettes = {
  light: {
    bg: "#F9FAFB",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    border: "#F3F4F6",
    text: "#111827",
    textMuted: "#6B7280",
    primary: "#DC2626",
    primaryText: "#FFFFFF",
    headerBg: "#DC2626",
    headerText: "#FFFFFF",
  },
  dark: {
    bg: "#0B0B0F",
    surface: "#141419",
    card: "#1B1B22",
    border: "#27272F",
    text: "#F3F4F6",
    textMuted: "#9CA3AF",
    primary: "#EF4444",
    primaryText: "#FFFFFF",
    headerBg: "#141419",
    headerText: "#F3F4F6",
  },
};

const STORAGE_KEY = "theme.mode";
const ThemeCtx = createContext<Ctx>({} as any);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const sys = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === "light" || v === "dark" || v === "system") setModeState(v);
    });
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem(STORAGE_KEY, m).catch(() => {});
  }, []);

  const theme: Theme = mode === "system" ? (sys === "dark" ? "dark" : "light") : mode;
  const toggle = useCallback(
    () => setMode(theme === "dark" ? "light" : "dark"),
    [theme, setMode]
  );

  return (
    <ThemeCtx.Provider value={{ mode, theme, setMode, toggle, colors: palettes[theme] }}>
      {children}
    </ThemeCtx.Provider>
  );
};

export const useTheme = () => useContext(ThemeCtx);
