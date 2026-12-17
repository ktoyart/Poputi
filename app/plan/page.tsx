import { currentUser, storageEnabled } from "../../lib/auth";
import { get, identity } from "../storage";
import { notFound } from "next/navigation";
import { Header, Footer } from "../../components/UI";
import Planner from "./Planner";
import { isEnglish, pageMetadata } from "../locale";
export const generateMetadata = pageMetadata("Планировщик", "Planner");
export default async function Plan({
  searchParams,
}: {
  searchParams: Promise<{
    restore?: string;
    demo?: string;
    sample?: string;
  }>;
}) {
  const { restore, demo, sample } = await searchParams,
    en = await isEnglish(),
    row = restore ? await get(restore) : null;
  if (restore && (!row || row.owner !== (await identity()))) notFound();
  const restored = row ? JSON.parse(row.trip) : undefined;
  const live = restored
    ? !!restored.stops[0]?.offer
    : demo !== "1" && !/^[012]$/.test(sample ?? "");
  return (
    <>
      <Header en={en} plan />
      <Planner
        storageEnabled={storageEnabled}
        userId={(await currentUser())?.id}
        en={en}
        restored={restored}
        live={live}
      />
      <Footer en={en} />
    </>
  );
}
