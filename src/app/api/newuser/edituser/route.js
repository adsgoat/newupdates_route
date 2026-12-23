import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import EditUser from "@/services/newuser/edituser";

export async function PUT(request) {
    const client = await getRedisClient();

    const email = await getSessionEmailByAuth();

    const token = await client.get(`auth_token_${email}`);

    const body = await request.json();

    const data = await EditUser(token, body);

    return Response.json(data);
}