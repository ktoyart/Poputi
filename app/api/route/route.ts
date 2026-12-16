import { schema, calculate } from "../../plan/model";
export async function POST(req: Request) {
  const data = schema.safeParse(await req.json().catch(() => null));
  return data.success
    ? Response.json(calculate(data.data))
    : Response.json({ error: "Некорректный маршрут" }, { status: 400 });
}
