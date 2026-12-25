"use client";

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// The top of a very large moon, lit from behind so the light rakes across its craters and dies away below. Everything
// is measured in CSS pixels. The sky above it is transparent apart from the glow, and the result is dithered by a
// fraction of a shade, so the long soft fades never show as bands.
const FRAG = `
precision highp float;
uniform vec2 uSize;    // canvas, in CSS px
uniform float uScale;  // device px per CSS px
uniform float uTop;    // where the top of the moon sits, from the top of the canvas
uniform float uR;      // the moon's radius

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.07 + 17.3; a *= .5; } return v; }

// one size of crater: a shallow bowl with a raised rim, at most one to a cell
float craters(vec2 p, float keep){
  vec2 c = floor(p);
  float h = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = c + vec2(float(x), float(y));
    if (hash(g + 9.7) > keep) continue;
    vec2 o = hash2(g);
    float rad = .14 + .32 * hash(g + 3.1);
    float t = length(p - g - .2 - o * .6) / rad;
    h += rad * (t < 1. ? (t * t - 1.) * .42 : 0.) + rad * .2 * exp(-(t - 1.) * (t - 1.) * (t < 1. ? 60. : 14.));
  }
  return h;
}
float height(vec2 s){
  return craters(s / 3.1, .42) * 2.4 + craters(s / 1.3 + 7.3, .3) * 1.05 + craters(s / .56 + 3.9, .26) * .44
    + craters(s / .24 + 1.7, .34) * .17 + (fbm(s * 1.3) - .5) * .42;
}
vec3 ramp(float v){
  vec3 c = mix(vec3(.0196, .0196, .0235), vec3(.2, .055, .12), smoothstep(0., .16, v));
  c = mix(c, vec3(.6, .22, .37), smoothstep(.1, .4, v));
  c = mix(c, vec3(.918, .416, .557), smoothstep(.34, .66, v));
  c = mix(c, vec3(.965, .651, .741), smoothstep(.6, .92, v));
  return mix(c, vec3(1., .93, .92), smoothstep(.88, 1.25, v));
}

void main(){
  vec2 px = gl_FragCoord.xy / uScale;
  vec2 e = vec2(px.x - uSize.x * .5, px.y - (uSize.y - uTop - uR));
  float r = length(e);
  float grain = (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 41.) - 1.) / 255.;

  // the surface
  vec3 n = vec3(e / max(r, uR), 0.);
  if (r < uR) n = vec3(e / uR, sqrt(1. - dot(e, e) / (uR * uR)));
  float u = asin(clamp(n.x, -1., 1.)), v = atan(n.z, n.y);
  float unit = uR / (90. + 40. * smoothstep(500., 1100., uR));
  vec2 s = vec2(u, v) * unit;
  float eps = .012;
  float h0 = height(s), hu = (height(s + vec2(eps, 0.)) - h0) / eps, hv = (height(s + vec2(0., eps)) - h0) / eps;
  vec3 tu = vec3(cos(u), -sin(u) * cos(v), -sin(u) * sin(v)), tv = vec3(0., -sin(v), cos(v));
  // (the relief flattens at the very edge, where craters are thinner than a pixel and would flicker)
  vec3 N = normalize(n - (hu * tu + hv * tv) * .4 * smoothstep(.02, .34, n.z));
  vec3 L = normalize(vec3(-.16, .56, -.82));
  float day = max(dot(N, L), 0.) * smoothstep(-.1, .22, dot(n, L));
  float land = .42 + 1.05 * smoothstep(.25, .75, fbm(s * .42 + 4.));
  float edge = pow(1. - n.z, 9.);
  float lit = day * land * 1.35 + edge * .5;
  vec3 body = ramp(lit);

  // the air above it: a tight bright line of light, then a long faint glow
  float o = max(r - uR, 0.);
  float lean = .72 + .28 * dot(e / max(r, 1.), normalize(vec2(-.5, 1.)));
  float glow = lean * (.62 * exp(-o / 7.) + .34 * exp(-o / 34.) + .2 * exp(-o / 120.)) * smoothstep(0., uTop * .55, px.y > 0. ? uSize.y - px.y : 0.);
  vec3 air = mix(vec3(.918, .416, .557), vec3(1., .8, .85), exp(-o / 5.)) * glow;

  float m = smoothstep(uR + .7, uR - .7, r);
  // the body sinks into the night of the page before the canvas ends
  body = mix(vec3(.0196, .0196, .0235), body, smoothstep(0., 240., px.y));
  vec3 col = mix(air, body, m) + grain;
  float a = mix(max(air.r, max(air.g, air.b)), 1., m);
  gl_FragColor = vec4(max(col, 0.), clamp(a + grain * (1. - m), 0., 1.));
}`;

// Draws the moon once. The WebGL context only exists for that one frame, so nothing keeps running: what stays on the page is
// a plain picture that scrolls and pinch-zooms like any other.
async function paint(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return false;
  // sharp on every screen, but never more than about four million pixels (far fewer on phones and tablets)
  const most = window.matchMedia("(pointer: coarse)").matches ? 1.5e6 : 4e6;
  const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(most / (w * h)));
  const off = document.createElement("canvas");
  off.width = Math.round(w * scale);
  off.height = Math.round(h * scale);
  const gl = off.getContext("webgl", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return false;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  // the same two sizes the CSS stand-in uses (.close-moon in close.css)
  const css = getComputedStyle(canvas.parentElement!.querySelector(".close-moon-disc")!);
  gl.uniform2f(gl.getUniformLocation(prog, "uSize"), w, h);
  gl.uniform1f(gl.getUniformLocation(prog, "uScale"), scale);
  gl.uniform1f(gl.getUniformLocation(prog, "uTop"), parseFloat(css.top));
  gl.uniform1f(gl.getUniformLocation(prog, "uR"), parseFloat(css.width) / 2);
  gl.viewport(0, 0, off.width, off.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Handed over as a finished picture: the browser copies a 2D canvas again for every frame it makes, as it zooms too. (The
  // picture takes a moment to make. The one before it stays until then, unless the window has changed again meanwhile.)
  const picture = await createImageBitmap(off);
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (canvas.clientWidth !== w) return false;
  canvas.width = off.width;
  canvas.height = off.height;
  canvas.getContext("bitmaprenderer")?.transferFromImageBitmap(picture);
  return true;
}

// The moon that rises at the end of the page (Contact, the 404 and the error page). Place it in a `relative` box: the
// top of the moon lands on that box's top edge, whatever is above it. Without WebGL or JavaScript a plain lit disc
// drawn in CSS stands in, in the same place.
export function MoonRise({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let near = false;
    let drawnAt = 0;
    let timer = 0;
    let idle = 0;
    const draw = async () => {
      // only a new width changes the picture; a phone's address bar coming and going does not
      if (!near || canvas.clientWidth === drawnAt) return;
      drawnAt = canvas.clientWidth;
      if (await paint(canvas)) canvas.dataset.drawn = "";
    };
    // Drawn well before it is reached, in a quiet moment (Safari has no idle callback: there, after a short pause), and
    // never while the top of the page is starting up, or while the page glides past on its way to the brief: drawing it can
    // hold the page still for a moment.
    const whenQuiet = () => {
      window.clearTimeout(timer);
      if (!window.requestIdleCallback) timer = window.setTimeout(draw, 200);
      else if (!idle) {
        idle = window.requestIdleCallback(
          () => {
            idle = 0;
            if (document.documentElement.classList.contains("lenis-smooth")) return whenQuiet();
            draw();
          },
          { timeout: 2500 },
        );
      }
    };
    const io = new IntersectionObserver(
      (seen) => {
        near = seen.at(-1)!.isIntersecting;
        if (near) whenQuiet();
      },
      { rootMargin: "250% 0px" },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(whenQuiet, 180);
    });
    ro.observe(canvas);
    // Android may throw the finished picture away while another app is in front, and nothing says so: back on the page the moon
    // is drawn again. (Whatever is there stays until then.)
    const onBack = () => {
      if (document.hidden) return;
      drawnAt = 0;
      if (near) whenQuiet();
    };
    document.addEventListener("visibilitychange", onBack);
    return () => {
      document.removeEventListener("visibilitychange", onBack);
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  return (
    <div aria-hidden className={`close-moon ${className}`}>
      <div className="close-moon-disc" />
      <canvas ref={ref} />
    </div>
  );
}
