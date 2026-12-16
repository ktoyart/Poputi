import { PrismaClient } from "@prisma/client";
const globalDB = globalThis as typeof globalThis & { poputiDB?: PrismaClient };
export const db = (globalDB.poputiDB ??= new PrismaClient());
