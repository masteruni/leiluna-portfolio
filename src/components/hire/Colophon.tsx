import { site } from "@/content/site";

// Only on paper, at the foot of the printed CV (the print rules in hire.css): how to reach us, and where the page is.
export function Colophon({ path }: { path: string }) {
  return (
    <p className="hire-colophon">
      <span>
        {site.name}: {site.email}
      </span>
      <span>
        {site.url}
        {path}
      </span>
    </p>
  );
}
