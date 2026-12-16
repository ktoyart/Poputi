import { lastCity } from "../../plan/cities";
import { z } from "zod";
import { sources, pageCount } from "../../plan/offer";
import { day } from "../../plan/model";
import { offers } from "../../../lib/providers";
import { signOffer } from "../../../lib/sign-offer";

const params = z
  .object({
    city: z.coerce.number().int().min(0).max(lastCity),
    origin: z.coerce.number().int().min(0).max(lastCity),
    guests: z.coerce.number().int().min(1).max(4),
    start: z.iso.date(),
    end: z.iso.date(),
    source: z.enum(sources),
    page: z.coerce.number().int().positive().default(1),
  })
  .refine(
    (s) =>
      s.page <= pageCount[s.source] &&
      s.city !== s.origin &&
      s.start >= day() &&
      s.end > s.start &&
      s.end <= day(730) &&
      Date.parse(s.end) - Date.parse(s.start) <= 365 * 86400000,
  );
export async function GET(req: Request) {
  const parsed = params.safeParse(
    Object.fromEntries(new URL(req.url).searchParams),
  );
  if (!parsed.success)
    return Response.json({ error: "dates" }, { status: 400 });
  try {
    const items = await offers(parsed.data.source, parsed.data);
    return Response.json(
      { items: items.map((data) => ({ data, signature: signOffer(data) })) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json({ error: "provider" }, { status: 503 });
  }
}
