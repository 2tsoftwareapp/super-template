import type { Metadata } from "next";
import { ShowcaseScreen } from "@/components/showcase/showcase-screen";

export const metadata: Metadata = { title: "Showcase" };

export default function ShowcasePage() {
  return <ShowcaseScreen />;
}
