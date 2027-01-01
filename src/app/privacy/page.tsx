import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { intro, parts, updated } from "@/content/privacy";
import { site } from "@/content/site";

const title = "Privacy policy";
const description = `What ${site.name} collects, why, and how to have it deleted.`;
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title, description, type: "website", url: "/privacy", siteName: site.name },
};

// Plain reading, in one column beside the headline on wide screens.
export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main id="main" className="px-5 pb-24 pt-32 sm:px-10 sm:pt-40 lg:pb-32">
        <article className="mx-auto grid max-w-7xl gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <header>
            <h1 className="title-inner">
              Privacy
              <br />
              policy
            </h1>
            <p className="mt-6 text-[0.9375rem] text-paper/70">Last updated {updated}</p>
          </header>
          <div className="max-w-[42rem]">
            <p className="text-xl leading-relaxed text-paper/85">{intro}</p>
            {parts.map((part) => (
              <section key={part.id} id={part.id} className="mt-12 scroll-mt-28">
                <h2 className="text-[1.625rem] font-semibold leading-tight tracking-[-0.02em]">{part.title}</h2>
                <div className="mt-4 space-y-4 text-lg leading-relaxed text-paper/75">
                  {part.text.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                  {part.list && (
                    <ul className="list-disc space-y-2.5 pl-5 marker:text-accent">
                      {part.list.map((t, i) => (
                        <li key={i} className="pl-1">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  {part.after?.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
