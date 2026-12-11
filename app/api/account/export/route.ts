import { exportUserData } from "@/lib/account";
import { unauthorized } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { currentUserId } from "@/lib/session";
import { userMessage } from "@/lib/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A JSON copy of everything stored about the signed-in user. */
export async function GET(): Promise<Response> {
  const userId = await currentUserId();
  if (!userId) return unauthorized();

  try {
    await rateLimit(`export:${userId}`, 10, 60 * 60);
  } catch (error) {
    return new Response(userMessage(error, "Too many requests."), { status: 429 });
  }

  const data = await exportUserData(userId);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="strategy-ai-data-${day}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
