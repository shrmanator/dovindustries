import type { Metadata } from "next";
import { VibeDrawResearch } from "@/components/vibe-draw-research";

export const metadata: Metadata = {
  title: "Vibe Draw research | Dovindustries",
  description: "Can AI improve a drawing by revisiting individual parts? Compare the original and revised images from a hand study.",
  alternates: { canonical: "/vibe-draw" },
};

export default function Research() {
  return <VibeDrawResearch />;
}
