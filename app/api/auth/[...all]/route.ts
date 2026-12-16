import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "../../../../lib/auth";

export const { GET, POST } = toNextJsHandler(
  auth ??
    (async () =>
      Response.json({ message: "Accounts unavailable" }, { status: 503 })),
);
