import { Platform } from "react-native";

export const IS_IOS = Platform.OS === "ios";

export const COLORS = {
  slate950: "#0F172A",
  slate800: "#1E293B",
  slate600: "#475569",
  slate500: "#64748B",
  slate400: "#94A3B8",
  slate200: "#E2E8F0",
  slate100: "#F1F5F9",
  iosBg: "#F2F2F7",
  androidBg: "#F4F6F8",
  white: "#FFFFFF",
  amber600: "#D97706",
  amber500: "#F59E0B",
  amber100: "#FEF3C7",
  amber50: "#FFFBEB",
  teal600: "#0D9488",
  teal100: "#CCFBF1",
  teal50: "#F0FDFA",
  green600: "#16A34A",
  green100: "#DCFCE7",
  red600: "#DC2626",
  red100: "#FEE2E2",
};

export const CANVAS_BG = IS_IOS ? COLORS.iosBg : COLORS.androidBg;
