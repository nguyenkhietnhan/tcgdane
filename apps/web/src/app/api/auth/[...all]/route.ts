import { getAuth } from "@/lib/auth-server/auth";
import { googleClient } from "@/lib/auth-server/config";

/**
 * The only web address of the sign-in library that is open: where Google sends the visitor back.
 * Everything else goes through the app's own forms, which validate and limit it.
 */
export async function GET(request: Request) {
  if (!googleClient() || new URL(request.url).pathname !== "/api/auth/callback/google") {
    return new Response("Not found", { status: 404 });
  }
  return getAuth().handler(request);
}
