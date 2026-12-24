// Marks the page (data-zoomed on <html>) while it's pinch-zoomed, or while a second finger is on it. Everything that
// moves by itself holds still then, and the header stays as it is: phones and tablets redraw each moving layer at every
// step of a zoom, which shows as flicker. Returns the function that stops watching.
export function watchZoom() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  let pinching = false;
  const sync = () => {
    root.toggleAttribute("data-zoomed", pinching || (vv ? vv.scale > 1.01 : false));
  };
  const onTouch = (e: TouchEvent) => {
    pinching = e.touches.length > 1;
    sync();
  };
  const touches = ["touchstart", "touchend", "touchcancel"] as const;
  vv?.addEventListener("resize", sync);
  touches.forEach((t) => window.addEventListener(t, onTouch, { passive: true }));
  sync();
  return () => {
    vv?.removeEventListener("resize", sync);
    touches.forEach((t) => window.removeEventListener(t, onTouch));
    root.removeAttribute("data-zoomed");
  };
}
