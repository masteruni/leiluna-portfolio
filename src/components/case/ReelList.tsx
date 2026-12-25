import type { Project } from "@/content/projects";

// The page's best reels, each by the first words of its caption, with what people did with it. Set in type, on the client's
// own dark colours, so it reads on a phone, aloud and in print, which a picture of the same list wouldn't.
export function ReelList({ reels }: { reels: NonNullable<Project["reels"]>["top"] }) {
  return (
    <ol className="night case-reels">
      {reels.map((r) => (
        <li key={r.words}>
          <span className="case-reels-words">{r.words}</span>
          <span className="sr-only">, </span>
          <span className="case-reels-views">
            {r.views}
            <span> views</span>
          </span>
          <span className="sr-only">, </span>
          <span className="case-reels-did">
            {r.likes} likes, {r.sends} sends
          </span>
        </li>
      ))}
    </ol>
  );
}
