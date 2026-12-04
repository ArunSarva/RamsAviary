import type { ThemeOverride } from "react-typescript-ui";

/** DESIGN.md v2 colors mapped onto react-typescript-ui theme tokens. */
export const aviaryTheme: ThemeOverride = {
  name: "ramsAviary",
  colors: {
    primary: "#7A1F2B",
    primaryText: "#FFFFFF",
    secondary: "#3F3B37",
    secondaryText: "#FFFFFF",
    success: "#2F7D4F",
    warning: "#B7791F",
    danger: "#B54141",
    info: "#3B6EA5",
    background: "#F7F6F4",
    surface: "#FFFFFF",
    surfaceHover: "#F7F6F4",
    border: "#E3E0DB",
    text: "#3F3B37",
    textMuted: "#7A756E",
    focusRing: "#7A1F2B",
  },
  radii: { sm: "6px", md: "8px", lg: "12px" },
  shadows: { sm: "0 1px 2px rgba(0,0,0,0.04)" },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    weightNormal: 400,
    weightMedium: 500,
    weightBold: 600,
  },
  // 44px tap targets for the default control size
  sizes: { controlHeight: { md: "44px" }, fontSize: { md: "15px" } },
};

/** App-level colors that have no theme token. */
export const colors = {
  income: "#2F7D4F",
  expense: "#B54141",
  pending: "#B7791F",
  brand: "#7A1F2B",
  brandTint: "#FAF1F2",
  heading: "#1F1C1A",
  muted: "#7A756E",
  border: "#E3E0DB",
  subtle: "#EFEDEA",
};

export const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");
