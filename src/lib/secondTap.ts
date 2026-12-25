// The second half of a double tap lands on whatever has just taken the button's place: it would pick an answer in the next
// step of the brief, follow a link below it, pause the film the first half opened, or close its window. Called at such a
// change, this ignores presses anywhere on the page for half a second.
const presses = ["mousedown", "click"] as const; // (the first is what puts the keyboard into a field)
let timer = 0;

function ignore(e: MouseEvent) {
  // With a mouse the browser counts the clicks, so a quick single click somewhere else still counts.
  if (e.detail === 1 && window.matchMedia("(pointer: fine)").matches) return;
  e.preventDefault();
  e.stopPropagation();
}

export function ignoreSecondTap() {
  window.clearTimeout(timer);
  presses.forEach((type) => window.addEventListener(type, ignore, true));
  timer = window.setTimeout(() => presses.forEach((type) => window.removeEventListener(type, ignore, true)), 500);
}
