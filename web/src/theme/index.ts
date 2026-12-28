import { MantineThemeOverride } from "@mantine/core";

/** Mantine is only used for form fields, dropdowns and dialogs. Everything else is drawn by skin/. */
export const mantineTheme = (accent: string): MantineThemeOverride => {
  const a = accent;
  return {
    colorScheme: "dark",
    fontFamily: "var(--font)",
    colors: { ox: [a, a, a, a, a, a, a, a, a, a] },
    primaryColor: "ox",
  };
};
