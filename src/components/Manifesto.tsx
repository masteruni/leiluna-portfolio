import { TrustedBy } from "./TrustedBy";

// The studio section: the brands we've worked with, under a centred "Trusted by", in two rows drifting past in
// opposite directions, from one edge of the screen to the other.
export function Manifesto() {
  return (
    <section id="studio" className="relative overflow-hidden pb-6 pt-12 md:pb-8 md:pt-16">
      <TrustedBy />
    </section>
  );
}
