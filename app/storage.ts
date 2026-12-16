import { db } from "../lib/db";
import { currentUser, secure, storageEnabled } from "../lib/auth";
import { calculate, type Trip } from "./plan/model";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";

const guestOwner = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export async function identity(create = false) {
  const user = await currentUser();
  if (user) return "user:" + user.id;
  const jar = await cookies();
  let token = jar.get("poputi")?.value;
  if (!token && create) {
    token = crypto.randomUUID();
    jar.set("poputi", token, {
      sameSite: "lax",
      httpOnly: true,
      secure,
      maxAge: 86400 * 90,
      path: "/",
    });
  }
  return token ? guestOwner(token) : "";
}

export async function claimGuestTrips(userId: string) {
  const jar = await cookies();
  const token = jar.get("poputi")?.value;
  if (!token) return;
  await db.poputiRecord.updateMany({
    where: { owner: guestOwner(token) },
    data: { owner: "user:" + userId },
  });
  jar.delete("poputi");
}

export async function save(owner: string, kind: string, id: string, t: Trip) {
  const record = {
    owner,
    kind,
    id,
    trip: JSON.stringify(t),
    amount: Math.round(calculate(t).total.amount),
    status:
      kind === "draft"
        ? "draft"
        : kind === "share"
          ? "published"
          : "pending_payment",
  };
  await db.poputiRecord.createMany({ data: [record], skipDuplicates: true });
  return get(id);
}
export async function get(id: string) {
  if (!storageEnabled) return null;
  return /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
    ? db.poputiRecord.findUnique({ where: { id } })
    : null;
}
export function list(owner: string) {
  return db.poputiRecord.findMany({
    where: { owner },
    orderBy: { created: "desc" },
  });
}
export async function update(id: string, owner: string, pay: boolean) {
  await db.poputiRecord.updateMany({
    where: {
      id,
      owner,
      kind: "booking",
      ...(pay ? { status: "pending_payment" } : {}),
    },
    data: { status: pay ? "confirmed" : "cancelled" },
  });
  return get(id);
}
export async function removePlan(id: string, owner: string) {
  return db.poputiRecord.deleteMany({
    where: { id, owner, kind: { in: ["draft", "share"] } },
  });
}
