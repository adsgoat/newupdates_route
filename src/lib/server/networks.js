import "server-only";
import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import GetNetworksAndNetworkCollections from "@/services/topbar/networksandnetworkcollections";
import { unstable_rethrow } from "next/navigation";

export async function getNetworks() {
    const client = await getRedisClient();
    const email = await getSessionEmailByAuth();
    const token = await client.get(`auth_token_${email}`);
    if (!token) return { networks: [], collections: {} };
    try {
        const data = await GetNetworksAndNetworkCollections(token);
        console.log("getNetworks data:", data);
        return {
            networks: data.networks || [],
            collections: data.collections || [],
        };
    } catch (err) {
        unstable_rethrow(err); // lets Next's DYNAMIC_SERVER_USAGE pass through
        console.error("getNetworks failed:", err);
        return { networks: [], collections: {} };
    }
}