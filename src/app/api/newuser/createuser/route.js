import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import CreateUser from "@/services/newuser/createuser";

export async function POST(request) {
    const client = await getRedisClient();

    const email = await getSessionEmailByAuth();

    const token = await client.get(`auth_token_${email}`);

    const body = await request.json();

    const data = await CreateUser(token, body);

    return Response.json(data);
}