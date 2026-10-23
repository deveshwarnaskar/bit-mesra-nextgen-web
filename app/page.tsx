import type { Metadata } from "next";
import { HomeV9 } from "@/components/HomeV9";
import { HomeNew } from "@/components/HomeNew";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return { title: process.env.BIT_PREVIEW_VARIANT === "new" ? "New prototype" : "Original prototype" };
}
export default function Home() {
  return process.env.BIT_PREVIEW_VARIANT === "new" ? <HomeNew /> : <HomeV9 />;
}
