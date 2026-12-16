import { createHmac } from "node:crypto";
import type { Quote } from "../app/plan/offer";

export function signOffer(q: Quote) {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET!)
    .update("poputi:offer:v1:")
    .update(JSON.stringify(q))
    .digest("hex");
}
