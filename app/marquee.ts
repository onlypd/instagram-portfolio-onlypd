import { useLayoutEffect, useRef } from "react";

// The browser runs the linear transform on the compositor. The four repeated
// cards cover the viewport at the seam, including the two-card categories.
export function useMarquee(
  group: string,
  count: number,
  paused: boolean,
  reduced: boolean,
) {
  const track = useRef<HTMLDivElement>(null);
  const advance = useRef((_direction: number) => {});
  const run = useRef((_playing: boolean) => {});
  useLayoutEffect(() => {
    const strip = track.current!;
    const viewport = strip.parentElement!;
    let motion: Animation,
      cycle = 0,
      duration = 0,
      stride = 0,
      frame = 0;
    let playing = false,
      visible = false,
      keyboard = false;
    let pointer: number | null = null,
      startX = 0,
      origin = 0,
      dragged = false;
    function sync() {
      if (!motion) return;
      if (
        visible &&
        playing &&
        !keyboard &&
        pointer === null &&
        !frame &&
        !document.querySelector("dialog[open]")
      )
        motion.play();
      else motion.pause();
    }
    run.current = (value) => {
      playing = value;
      sync();
    };
    function position() {
      return motion
        ? ((Number(motion.currentTime) % duration) / duration) * cycle
        : 0;
    }
    function seek(x: number) {
      motion.currentTime = ((((x % cycle) + cycle) % cycle) / cycle) * duration;
    }
    function measure() {
      const width =
        strip.children[count].getBoundingClientRect().left -
        strip.children[0].getBoundingClientRect().left;
      if (!width || Math.abs(width - cycle) < 0.01) return;
      const fraction = cycle ? position() / cycle : 0;
      motion?.cancel();
      cycle = width;
      duration = (1000 * width) / (viewport.clientWidth < 500 ? 52 : 72);
      stride = cycle / count;
      motion = strip.animate(
        [
          { transform: "translate3d(0px,0,0)" },
          { transform: "translate3d(" + -cycle + "px,0,0)" },
        ],
        { duration, iterations: Infinity, easing: "linear" },
      );
      motion.currentTime = fraction * duration;
      sync();
    }
    advance.current = (direction) => {
      cancelAnimationFrame(frame);
      const from = position(),
        start = performance.now();
      motion.pause();
      function glide(now: number) {
        const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 430));
        seek(from + direction * stride * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(glide);
        else {
          frame = 0;
          sync();
        }
      }
      glide(start);
    };
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = e.pointerId;
      startX = e.clientX;
      origin = position();
      dragged = false;
      keyboard = false;
      sync();
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) < 6) return;
      if (!dragged) strip.setPointerCapture(e.pointerId);
      dragged = true;
      seek(origin - dx);
    }
    function end(e: PointerEvent) {
      if (pointer === e.pointerId) {
        pointer = null;
        sync();
      }
    }
    function click(e: MouseEvent) {
      if (dragged && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    function focus(e: FocusEvent) {
      const button = e.target as HTMLButtonElement;
      if (!button.matches(":focus-visible")) return;
      keyboard = true;
      cancelAnimationFrame(frame);
      frame = 0;
      sync();
      seek(Array.from(strip.children).indexOf(button) * stride);
    }
    function blur() {
      keyboard = false;
      sync();
    }
    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const dialogs = new MutationObserver(sync);
    document
      .querySelectorAll("dialog")
      .forEach((node) =>
        dialogs.observe(node, { attributes: true, attributeFilter: ["open"] }),
      );
    measure();
    resize.observe(strip);
    resize.observe(strip.children[0]);
    observer.observe(viewport);
    const events = new AbortController();
    const { signal } = events;
    strip.addEventListener("pointerdown", down, { signal });
    strip.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
    strip.addEventListener("click", click, { capture: true, signal });
    strip.addEventListener("focusin", focus, { signal });
    strip.addEventListener("focusout", blur, { signal });
    return () => {
      cancelAnimationFrame(frame);
      motion?.cancel();
      resize.disconnect();
      observer.disconnect();
      dialogs.disconnect();
      events.abort();
    };
  }, [group, count, reduced]);
  useLayoutEffect(() => {
    run.current(!paused);
  }, [paused, group, count, reduced]);
  return { track, advance };
}
