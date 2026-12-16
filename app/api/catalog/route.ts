import { z } from "zod";
import { items } from "../../plan/catalog";
export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const city = z.coerce.number().int().min(0).max(2).safeParse(q.get("city"));
  const bounds = z
    .array(z.coerce.number().finite())
    .length(4)
    .safeParse(q.get("bbox")?.split(","));
  if (!city.success || !bounds.success)
    return new Response(null, { status: 400 });
  const [w, s, e, n] = bounds.data;
  return Response.json(
    items(city.data, false)
      .filter((p) => p.lng >= w && p.lng <= e && p.lat >= s && p.lat <= n)
      .map((p) => p.id),
  );
}
