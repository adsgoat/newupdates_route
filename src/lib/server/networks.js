import "server-only";
import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import GetNetworksData from "@/services/creatives/getNetWorksData";
import { unstable_rethrow } from "next/navigation";

export async function getNetworks() {
    const client = await getRedisClient();
    const email = await getSessionEmailByAuth();
    const token = await client.get(`auth_token_${email}`);
    if (!token) return null; 
    try {
        const data = await GetNetworksData(token);
        return Array.isArray(data) ? data : [];
    } catch (err) {
        unstable_rethrow(err); // lets Next's DYNAMIC_SERVER_USAGE pass through
        console.error("getNetworks failed:", err);
        return [];
    }
}