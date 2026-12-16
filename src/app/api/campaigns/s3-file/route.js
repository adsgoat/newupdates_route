import getRedisClient from "@/lib/redis";
import getSessionEmailByAuth from "@/lib/sessionemailbyauth";
import { fetchS3File } from "@/services/campaigns/s3/s3-file";

export async function GET(req) {
  try {
    const existingUrl = req.nextUrl.searchParams.get("url");

    if (!existingUrl) {
      return Response.json(
        { error: "Missing 'url' query param" },
        { status: 400 }
      );
    }

    const client = await getRedisClient();
    const email = await getSessionEmailByAuth();
    const token = await client.get(`auth_token_${email}`);

    if (!token) {
      return Response.json(
        { error: "Authentication token not found" },
        { status: 401 }
      );
    }

    const result = await fetchS3File(existingUrl, token);

    if (!result.ok) {
      return Response.json(
        { error: `Failed to fetch S3 file (${result.status})` },
        { status: result.status }
      );
    }

    return new Response(result.body, {
      status: 200,
      headers: {
        "Content-Type":
          result.headers.get("content-type") || "application/octet-stream",
      },
    });
  } catch (error) {
    console.error("S3 API error:", error.response?.data || error);

    return Response.json(
      {
        error:
          error.response?.data?.message ||
          error.message ||
          "S3 file fetch failed",
      },
      {
        status: error.response?.status || 502,
      }
    );
  }
}