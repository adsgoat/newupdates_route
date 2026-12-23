import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import DeleteUser from "@/services/newuser/deleteuser";

export async function DELETE(request) {
    const client = await getRedisClient();

    const email = await getSessionEmailByAuth();

    const token = await client.get(`auth_token_${email}`);

    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("email");

    const data = await DeleteUser(token, userEmail);

    return Response.json(data);
}