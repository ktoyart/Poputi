import { currentUser } from "../../../lib/auth";
import { claimGuestTrips } from "../../storage";

export async function POST(request: Request) {
  if (
    request.headers.get("content-type") !== "application/json" ||
    ![null, "same-origin"].includes(request.headers.get("sec-fetch-site"))
  )
    return new Response(null, { status: 403 });
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  await claimGuestTrips(user.id);
  return new Response(null, { status: 204 });
}
