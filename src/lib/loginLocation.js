// lib/loginLocation.js  (server only; called from the NextAuth signIn callback)
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import getRedisClient from "./redis";

function readGeoCookie(value) {
    try {
        const geo = JSON.parse(value);
        return Number.isFinite(geo?.lat) && Number.isFinite(geo?.lng) ? geo : null;
    } catch {
        return null;
    }
}

// Never throws and never makes login wait for the backend
export async function saveLoginLocation(email) {
    const client = await getRedisClient();
    const token = await client.get(`auth_token_${email}`);
    try {
        const h = await headers();
        const geo = readGeoCookie((await cookies()).get("login_geo")?.value);
        const userAgent = h.get("user-agent") ?? "";

        const record = {
            timestamp: new Date().toISOString(),
            name: email,
            ip: h.get("x-forwarded-for")?.split(",")[0].trim() ?? null,
            lat: geo?.lat ?? null,
            lon: geo?.lng ?? null,
            accuracyMetres: geo?.accuracy ?? null,
            timezone: geo?.timezone ?? null,
            device: { type: /Mobi|Android|iPhone|iPad/i.test(userAgent) ? "mobile" : "desktop" },
            userAgent,
        };

        // Runs after the response has been sent
        after(async () => {
            try {
                const res = await fetch("https://app.vyaktimetrics.com/userhistory/userlogs/v2", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token
                    },
                    body: JSON.stringify(record),
                    signal: AbortSignal.timeout(10000),
                });
                // const data = await res.json();
                // console.log(data, "data");
                if (!res.success) console.error("Login record rejected:", res.status);
            } catch (error) {
                console.error("Login record upload failed:", error.message);
            }
        });
    } catch (error) {
        console.error("Login location failed:", error.message);
    }
}