import type { Metadata } from "next";
import { HomeNew } from "@/components/HomeNew";

export const metadata: Metadata = { title: "New prototype" };
export default function NewPrototype() { return <HomeNew />; }
