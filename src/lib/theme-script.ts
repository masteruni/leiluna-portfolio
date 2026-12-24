export const THEME_KEY = "leiluna:theme";
export const INTRO_KEY = "leiluna:intro"; // when this visitor last saw the intro
export const STILL_KEY = "leiluna:still"; // "1" while the visitor has paused the motion (see still.ts)
const INTRO_DAYS = 14; // someone comparing studios comes back in new tabs for days: once is enough
const INTRO_LIMIT = 4000; // the longest the intro may cover the page

// Runs in <head> before the page paints.
// 1) The theme, so there's no flash of the wrong one: a saved choice wins, otherwise the device's setting decides.
// 2) Whether the visitor has paused the motion (data-still, see still.ts).
// 3) Whether this visit gets the intro: on the homepage (not on a link to one of its sections), once a fortnight, never
//    with reduced motion ("/?intro" plays it again). "seen" hides the loader from the first paint; "pending" also holds
//    the hero's entrance until it opens (see globals.css). The limit is counted here, where it can't fail: if the page's
//    scripts are late or one is missing, the page still shows. Loader.tsx stops this clock when it takes over.
// (Kept apart from theme.ts so the server layout can import it.)
export const themeScript = `(function(){var d=document.documentElement,i="seen";try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";d.dataset.theme=t}catch(e){d.dataset.theme="dark"}try{if(localStorage.getItem("${STILL_KEY}"))d.dataset.still=""}catch(e){}try{if(!("still" in d.dataset)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&location.pathname+location.hash==="/"&&(/[?&]intro\\b/.test(location.search)||!(Date.now()-localStorage.getItem("${INTRO_KEY}")<${INTRO_DAYS * 864e5})))i="pending"}catch(e){}d.dataset.intro=i;if(i==="pending")window.introLimit=setTimeout(function(){if(d.dataset.intro==="pending")d.dataset.intro="seen"},${INTRO_LIMIT})})()`;
