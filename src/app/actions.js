"use server";

import { setThemeInRedis } from "@/lib/server/theme";

export async function saveTheme(mode) {
  if (mode !== "light" && mode !== "dark") return; // never trust client input
  await setThemeInRedis(mode);
}