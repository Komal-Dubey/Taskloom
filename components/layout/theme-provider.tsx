"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemeProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isLogin = /^\/(login|signup)/.test(usePathname());

  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="light"
      forcedTheme={isLogin ? "light" : undefined}
      disableTransitionOnChange
    >
      {children}
    </NextThemeProvider>
  );
}
