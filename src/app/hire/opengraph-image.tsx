import { overview } from "@/content/hire";
import { hireCard } from "./card";

// The card people see when /hire is shared.
export const alt = "Hiring? Meet Mj and Sven, Leiluna Studio";
export { size } from "../library/og";
export { contentType } from "../og-jpeg";

export default function Image() {
  return hireCard({ who: "both", ask: overview.ask, answer: overview.answer });
}
