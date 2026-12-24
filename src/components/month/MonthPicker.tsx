import { months } from "@/content/month";

// "Show a month for": the planner's divider tabs, standing on the edge of the calendar's sheet. They're radio buttons
// underneath, so it's one stop for the Tab key, the arrows choose, and a screen reader hears one of three.
export function MonthPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  if (months.length < 2) return null;
  return (
    <div role="radiogroup" aria-labelledby="month-for" className="month-picker">
      <p id="month-for">Show a month for</p>
      <div className="month-tabs">
        {months.map((m) => (
          <label key={m.id} className="month-tab">
            <input type="radio" name="month-for" value={m.id} checked={m.id === value} onChange={() => onChange(m.id)} className="sr-only" />
            {m.name}
          </label>
        ))}
      </div>
    </div>
  );
}
