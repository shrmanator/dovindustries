import type { Metadata } from "next";
import { VibeDrawResearch } from "@/components/vibe-draw-research";

export const metadata: Metadata = {
  title: "Vibe Draw | Dovindustries",
  description: "A drawing engine for AI. Watch a bear go from a first sketch to a finished painting.",
  alternates: { canonical: "/vibe-draw" },
};

export default function Research() {
  return <VibeDrawResearch />;
}
