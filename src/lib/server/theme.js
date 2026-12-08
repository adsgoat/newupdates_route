import "server-only";
import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import { unstable_rethrow } from "next/navigation";

export async function getTheme() {
  try {
    const client = await getRedisClient();
    const email = await getSessionEmailByAuth();
    if (!email) return "light";                  // not logged in
    const theme = await client.get(`theme_${email}`);
    return theme === "dark" ? "dark" : "light";  // validate + fallback
  } catch (err) {
    unstable_rethrow(err); // lets Next's DYNAMIC_SERVER_USAGE pass through
    console.error("getTheme failed:", err);
    return "light";                              // never break the whole layout
  }
}

export async function setThemeInRedis(mode) {
  const client = await getRedisClient();
  const email = await getSessionEmailByAuth();
  if (!email) return;
  await client.set(`theme_${email}`, mode);
}