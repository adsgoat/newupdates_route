import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import CheckUser from "@/services/newuser/checkemail";

export async function PATCH(request) {
    const client = await getRedisClient();

    const email = await getSessionEmailByAuth();

    const token = await client.get(`auth_token_${email}`);

    const body = await request.json();

    const data = await CheckUser(token, body);

    return Response.json(data);
}