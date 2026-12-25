import Image from "next/image";
import type { Founder } from "@/content/hire";

// Every certificate in the open, each with its issuer's mark on the same piece of white paper, so all of them read.
export function Certificates({ f }: { f: Founder }) {
  return (
    <ul className="hire-certs">
      {f.certifications.map((c) => (
        <li key={c.name}>
          {c.logo && <Image src={c.logoLight ?? c.logo} alt="" width={56} height={56} />}
          <span>
            {c.name}
            <span className="sr-only">, </span>
            <span className="hire-small">{c.issuer}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
