import { examples, type Service } from "./examples";

// Everything a service covers, in one list with an order of importance: the three that say most first and larger, then
// the rest of the sheet, smaller, in two columns.
export function ServiceItems({ service: { id, items } }: { service: Service }) {
  const { first } = examples[id];
  return (
    <ul className="orbit-items">
      {items
        .filter((it) => first.includes(it))
        .sort((a, b) => first.indexOf(a) - first.indexOf(b))
        .map((it) => (
          <li key={it} className="orbit-item-first">
            {it}
          </li>
        ))}
      {items
        .filter((it) => !first.includes(it))
        .map((it) => (
          <li key={it}>{it}</li>
        ))}
    </ul>
  );
}
