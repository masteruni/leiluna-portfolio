import type { ReactNode } from "react";
import { textLink } from "@/components/ui/textLink";
import { site } from "./site";

// The privacy policy, /privacy. Google, YouTube and Meta read this page to allow our posting tool (Leiluna Automations), so
// keep it true: when the site or the tool starts to collect, use or share something else, say so here and change `updated`.
export const updated = "January 1, 2027";

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={textLink}>
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);
const Mail = () => (
  <a href={`mailto:${site.email}`} className={textLink}>
    {site.email}
  </a>
);

type Part = { id: string; title: string; text: ReactNode[]; list?: ReactNode[]; after?: ReactNode[] };

export const intro = `This page explains what ${site.name} collects, why, and what you can ask us to do about it. It covers this website and Leiluna Automations, the tool we use to publish our clients' content.`;

export const parts: Part[] = [
  {
    id: "website",
    title: "On this website",
    text: ["You can look around without telling us who you are. We receive personal details only when you send them:"],
    list: [
      "Project brief: your name and email, and anything else you choose to add, such as your brand, a link, your budget or a message.",
      "Free Orbit Check: your Instagram handle and your email.",
      "Email or a booked call: whatever you write to us or enter in the booking form.",
    ],
    after: [
      "We use these to reply to you, prepare the work you asked about and run our projects together. We don't sell them or use them for advertising.",
      "We count visits with Vercel Web Analytics, which doesn't use cookies and shows us totals such as pages viewed, country and type of device. Your browser also remembers a few settings on your own device, such as the light or dark theme, the pieces you saved and a brief you haven't sent yet. To stop spam, our server briefly checks the internet address a form is sent from.",
    ],
  },
  {
    id: "automations",
    title: "Leiluna Automations",
    text: [
      "Leiluna Automations is a private tool used by our team. It reads our content calendar and publishes approved videos to the social accounts connected to it. An account is connected only when its owner, or someone its owner has authorized, signs in and agrees.",
    ],
    list: [
      "Google Sheets and Google Drive: we look up the calendar file by name, read it (captions, dates and video links) and write back the status and link of each post.",
      "YouTube: we upload videos with their title, description and visibility to the connected channel.",
      "Facebook and Instagram: we read the name and ID of the connected Page and its Instagram account, and publish videos and captions to them.",
    ],
    after: [
      "We use this access only to publish and keep track of that content. We don't sell the data, use it for advertising or use it to train AI models. Our team sees it only to run the service, to fix a problem, for security or when the law requires it.",
      "Sign-in keys are stored encrypted on a computer the studio controls. We never see or store your password.",
    ],
  },
  {
    id: "google",
    title: "Google and YouTube",
    text: [
      <>
        Leiluna Automations uses YouTube API Services. By connecting a channel you also agree to the <Out href="https://www.youtube.com/t/terms">YouTube Terms of Service</Out>, and Google handles your data under the{" "}
        <Out href="https://policies.google.com/privacy">Google Privacy Policy</Out>.
      </>,
      <>
        Our use and transfer of information received from Google APIs follows the{" "}
        <Out href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including its Limited Use requirements.
      </>,
    ],
  },
  {
    id: "sharing",
    title: "Who else handles it",
    text: ["We share data only with the services that make this work, and only what each one needs:"],
    list: [
      "Vercel hosts this website and counts visits.",
      "Resend delivers the forms on this site to our inbox.",
      "Google provides our email, files and content calendar.",
      "Calendly handles call bookings.",
      "YouTube, Facebook and Instagram receive the content we publish to them.",
    ],
    after: ["We may also share information when the law requires it."],
  },
  {
    id: "choices",
    title: "Keeping and deleting",
    text: [
      "We keep messages and project files for as long as we need them to reply, do the work and meet legal duties such as tax records. We keep access to a connected account until you ask us to remove it or you remove it yourself.",
      <>
        You can disconnect us at any time from your <Out href="https://myaccount.google.com/connections">Google Account connections</Out> or, for Facebook and Instagram, under Business integrations in your Facebook settings.
      </>,
      <>
        To see, correct or delete what we hold about you, email <Mail /> with the subject “Delete my data” or a short note on what you need. We delete data from connected accounts within 7 days of your request.
      </>,
    ],
  },
  {
    id: "contact",
    title: "Questions and changes",
    text: [
      <>
        For any privacy question or complaint, write to <Mail />. If this policy changes, we&apos;ll update this page and the date at the top.
      </>,
    ],
  },
];
