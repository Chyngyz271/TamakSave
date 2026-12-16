import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TamakSave KG — Pitch",
  description: "Hackathon pitch deck for TamakSave KG, a food-rescue app for Bishkek",
};

export default function PitchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
