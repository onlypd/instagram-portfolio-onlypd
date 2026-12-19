import { useEffect } from "react";
const tau = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const fract = (n: number) => n - Math.floor(n);
type Pen = CanvasRenderingContext2D;

// Two independent layers: scroll controls the camera, elapsed time drives
// the moving details even when the visitor stops on a section.
function comic(
  c: Pen,
  w: number,
  h: number,
  t: number,
  travel: number,
  hero: boolean,
) {
  const small = w <= 820;
  const x = w * (small ? (hero ? 0.5 : 0.12) : hero ? 0.73 : 0.14);
  const y = h * (small ? (hero ? 0.71 : 0.16) : 0.5);
  const radius = Math.hypot(w, h);
  c.save();
  c.translate(x, y);
  c.rotate((hero ? 1 : -1) * (0.087 * t + travel * 0.42));
  const fill = c.createRadialGradient(
    0,
    0,
    0,
    0,
    0,
    Math.min(radius, Math.max(h, w * 0.67)),
  );
  fill.addColorStop(0, hero ? "#fff9b5" : "#edfcff");
  fill.addColorStop(0.6, hero ? "#fff6aa50" : "#ffffff54");
  fill.addColorStop(1, "#ffffff00");
  c.fillStyle = fill;
  for (let i = 0; i < 20; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(radius, -radius * 0.07);
    c.lineTo(radius, radius * 0.07);
    c.fill();
    c.rotate(tau / 20);
  }
  c.restore();
  c.save();
  c.translate(x, y);
  const range = Math.max(w * 0.65, h * 0.65);
  for (let i = 1; i <= 47; i++) {
    const p = fract(
      t * (0.32 + fract(i * 0.37) * 0.36) + i * 0.74 + travel * 0.35,
    );
    const r = (0.12 + p * 0.9) * range;
    c.rotate(2.4);
    c.globalAlpha = Math.sin(p * Math.PI) * 0.8;
    c.fillStyle = i % 3 === 0 ? (hero ? "#ff8f00" : "#267ce8") : "#fff";
    const length = range * (0.03 + 0.08 * fract(i * 0.11));
    c.beginPath();
    c.moveTo(r, 0);
    c.lineTo(r + length, small ? 2 : 3);
    c.lineTo(r + length, -1);
    c.fill();
  }
  c.restore();
}
function studio(c: Pen, w: number, h: number, t: number, travel: number) {
  const small = w <= 820;
  const y = h * (small ? 0.21 : 0.51);
  const gradient = c.createLinearGradient(0, 0, w, 0);
  gradient.addColorStop(0, "#986fff00");
  gradient.addColorStop(small ? 0.12 : 0.42, "#bb66ff55");
  gradient.addColorStop(0.58, "#5dfde7");
  gradient.addColorStop(0.85, "#ed94ff");
  gradient.addColorStop(1, "#8268ff");
  c.strokeStyle = gradient;
  for (let n = 0; n < 8; n++) {
    c.beginPath();
    c.lineWidth = n === 0 ? 3 : 1.4;
    c.globalAlpha = n === 0 ? 1 : 0.6;
    for (let x = 0; x <= w + 5; x += 5) {
      const u = x / w;
      const volume =
        (small ? 0.09 : 0.16) * h * (small ? 1 : clamp((u - 0.29) * 4));
      const a =
        volume *
        Math.sin(u * 19 - t * 2.7 + n * 0.18 + travel * 2) *
        Math.cos(u * 8 + t * 1.4 + n * 0.12);
      c.lineTo(x, y + a + n * 3);
    }
    c.stroke();
  }
  for (let i = 0; i < 50; i++) {
    const p = fract(t * (0.07 + 0.11 * fract(i * 0.123)) + i * 0.339);
    c.globalAlpha = 0.8 * Math.sin(p * Math.PI);
    c.fillStyle = i % 2 ? "#99ffed" : "#fb95ff";
    c.beginPath();
    c.arc(
      fract(i * 0.618) * w + Math.sin(p * 7) * 24,
      (1 - p) * h,
      1 + (i % 3),
      0,
      tau,
    );
    c.fill();
  }
}
function sky(c: Pen, w: number, h: number, t: number, travel: number) {
  const small = w <= 820;
  const highZone = small ? 0.3 : 0.65;
  for (let i = 0; i < 9; i++) {
    const width = (small ? 95 : 160) * (0.6 + fract(i * 0.74));
    const x =
      (w + width * 2) *
        fract(0.14 * i + t * (0.012 + 0.007 * (i % 3)) + travel * 0.11) -
      width;
    const y = h * highZone * (0.12 + fract(i * 0.68) * 0.83);
    c.save();
    c.translate(x, y);
    c.scale(width / 120, width / 120);
    c.globalAlpha = i % 3 === 0 ? 0.78 : 0.47;
    c.fillStyle = "#fffdf5";
    c.beginPath();
    c.moveTo(-60, 0);
    c.bezierCurveTo(-58, -12, -48, -15, -35, -14);
    c.bezierCurveTo(-35, -46, 6, -46, 9, -22);
    c.bezierCurveTo(21, -32, 36, -20, 34, -11);
    c.bezierCurveTo(47, -12, 62, -5, 65, 0);
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = fract(t * 0.047 + 0.18 + travel * 0.06) * (w + 260) - 80 - 38 * i;
    const y = h * (small ? 0.085 : 0.17) + Math.sin(t + i) * 6 + i * 9;
    const wing = 7 * Math.sin(t * 4 + i);
    c.strokeStyle = "#163d49";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 10, y - wing);
    c.quadraticCurveTo(x - 4, y - 5, x, y);
    c.quadraticCurveTo(x + 4, y - 5, x + 10, y - wing);
    c.stroke();
  }
}
function call(c: Pen, w: number, h: number, t: number, travel: number) {
  const small = w <= 820;
  c.save();
  c.translate(w * (small ? 0.48 : 0.73), h * (small ? 0.61 : 0.45));
  for (let i = 0; i < 4; i++) {
    const p = fract(t * 0.39 + i / 4 + travel * 0.25);
    c.globalAlpha = (1 - p) * 0.84;
    c.strokeStyle = i % 2 ? "#ffda27" : "#fff7dd";
    c.lineWidth = 2 + 6 * (1 - p);
    c.beginPath();
    c.arc(0, 0, (0.14 + 0.58 * p) * h, 0, tau);
    c.stroke();
  }
  c.restore();
  for (let i = 0; i < 34; i++) {
    const p = fract(t * (0.13 + 0.08 * fract(i * 0.456)) + i * 0.28);
    c.save();
    c.translate(
      fract(i * 0.618) * w + Math.sin(i + p * 7) * 40,
      h * (p * 1.2 - 0.1),
    );
    c.rotate(i + p * 8);
    c.fillStyle = ["#ffec81", "#fff8e9", "#b03228"][i % 3];
    c.fillRect(-3, -8, small ? 4 : 6, small ? 11 : 17);
    c.restore();
  }
}

export function useEffects(reduced: boolean) {
  useEffect(() => {
    const layers = Array.from(
      document.querySelectorAll<HTMLCanvasElement>(".fx"),
      (canvas) => {
        const scene = canvas.parentElement!;
        const context = canvas.getContext("2d");
        return {
          scene,
          canvas,
          context,
          width: 0,
          height: 0,
          travel: 0,
          visible: false,
        };
      },
    );
    let frame = 0,
      dirty = true,
      last = 0;
    const invalidate = () => {
      dirty = true;
    };
    const resize = new ResizeObserver(invalidate);
    layers.forEach((l) => resize.observe(l.scene));
    const update = () => {
      const sizes = layers.map((l) => l.scene.getBoundingClientRect());
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const progress = document.querySelector<HTMLElement>(".progress");
      if (progress)
        progress.style.transform = "scaleX(" + clamp(scrollY / maxScroll) + ")";
      layers.forEach((layer, index) => {
        const { width, height, top, bottom } = sizes[index];
        const { canvas, scene, context } = layer;
        layer.visible = top < vh && bottom > 0;
        scene.classList.toggle("offstage", !layer.visible);
        if (!layer.visible) return;
        const arrival =
          1 - clamp((vh - top) / Math.min(vh * 0.53, height * 0.74));
        const exit = 1 - clamp(bottom / Math.min(vh * 0.42, height * 0.6));
        layer.travel = clamp((vh - top) / (height + vh));
        scene.style.setProperty("--arrival", String(index === 0 ? 0 : arrival));
        scene.style.setProperty("--exit", String(exit));
        scene.style.setProperty("--travel", String(layer.travel - 0.5));
        if (context && (layer.width !== width || layer.height !== height)) {
          layer.width = width;
          layer.height = height;
          const ratio = Math.min(
            devicePixelRatio,
            1.35,
            Math.sqrt(1050000 / (width * height)),
          );
          canvas.width = Math.ceil(width * ratio);
          canvas.height = Math.ceil(height * ratio);
          context.setTransform(ratio, 0, 0, ratio, 0, 0);
        }
      });
      dirty = false;
    };
    function draw(ms: number) {
      const changed = dirty;
      if (dirty) update();
      if (changed || ms - last >= 1000 / 30) {
        last = ms;
        for (const {
          context: c,
          visible,
          width: w,
          height: h,
          travel,
          scene,
        } of layers) {
          if (!c || !visible) continue;
          c.clearRect(0, 0, w, h);
          c.save();
          const t = ms / 1000;
          if (scene.id === "voice-lab") studio(c, w, h, t, travel);
          else if (scene.id === "about") sky(c, w, h, t, travel);
          else if (scene.tagName === "FOOTER") call(c, w, h, t, travel);
          else comic(c, w, h, t, travel, scene.classList.contains("top"));
          c.restore();
        }
      }
      frame = requestAnimationFrame(draw);
    }
    if (reduced) {
      layers.forEach(({ scene, canvas }) => {
        scene.classList.remove("offstage");
        for (const prop of ["--arrival", "--exit", "--travel"])
          scene.style.removeProperty(prop);
        canvas.width = 0;
      });
      resize.disconnect();
      return;
    }
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    };
  }, [reduced]);
}
