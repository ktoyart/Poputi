import { createHmac, randomBytes } from "node:crypto";
import type { Quote } from "../app/plan/offer";

// Without a configured secret, offers are local-only. The booking API
// rejects all writes in this mode, even within the same process.
const key = process.env.BETTER_AUTH_SECRET || randomBytes(32);
export function signOffer(q: Quote) {
  return createHmac("sha256", key)
    .update("poputi:offer:v1:")
    .update(JSON.stringify(q))
    .digest("hex");
}
