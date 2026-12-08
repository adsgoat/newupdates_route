import "server-only";
import { cookies, headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";

export async function getTopbarData() {
    try {
        const h = await headers();
        const host = h.get("host");
        const proto =
            h.get("x-forwarded-proto") ||
            (host?.startsWith("localhost") ? "http" : "https");

        const res = await fetch(`${proto}://${host}/api/topbar/combined`, {
            headers: { cookie: (await cookies()).toString() },
            cache: "no-store",
        });

        // console.log("getTopbarData status:", res.status);
        if (!res.ok) return null;

        const data = await res.json();
        // console.log("getTopbarData raw:", data);

        return {
            notifications:
                data?.notifications && typeof data.notifications === "object"
                    ? data.notifications
                    : {},
            stickyNotes: Array.isArray(data?.stickyNotes) ? data.stickyNotes : [],
            timezones: Array.isArray(data?.timezones?.timezones) ? data.timezones?.timezones : [],
            isMuted:
                data?.notificationSound === "true" || data?.notificationSound === true,
            profileImage: typeof data?.profileImage === "string" ? data.profileImage : null,
        };
    } catch (err) {
        unstable_rethrow(err); // lets Next's internal errors through
        console.error("getTopbarData failed:", err);
        return null;
    }
}

export function toTopbarPreloadedState(data) {
    if (!data) return {};
    return {
        notifications: { items: data.notifications },
        notificationSound: { isMuted: data.isMuted },
        stickyNotes: { items: data.stickyNotes },
        timezones: { zones: data.timezones },
        profileImage: { url: data.profileImage },
    };
}