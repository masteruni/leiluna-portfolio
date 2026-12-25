import { notFound } from "next/navigation";
import { answerOf, getRole, roles } from "@/content/hire";
import { hireCard } from "../card";

// The card people see when a role's page is shared: the question from their job post, and who answers it.
export const alt = "Hiring for a role? Meet the person who leads it at Leiluna Studio";
export { size } from "../../library/og";
export { contentType } from "../../og-jpeg";

export function generateStaticParams() {
  return roles.map((r) => ({ role: r.id }));
}

export default async function Image({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const r = getRole(role);
  if (!r) notFound();
  return hireCard({ who: r.founder.name.toLowerCase(), ask: r.ask, answer: answerOf(r) });
}
