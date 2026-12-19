import { useEffect, useRef, useState } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as T from "three";
import { MicVocal } from "lucide-react";
export default function Mic({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, set] = useState(false);
  useEffect(() => {
    const c = ref.current!;
    if (!c) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: c,
        alpha: true,
        antialias: true,
      });
    } catch {
      set(true);
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(35, 1, 0.1, 50),
      mic = new T.Group();
    camera.position.z = 9;
    scene.add(mic, new T.HemisphereLight(0xffffff, 0xffccaa, 1.6));
    for (const x of [-3, 4]) {
      const l = new T.DirectionalLight(0xffffff, 3);
      l.position.set(x, 4, x === 4 ? -2 : 4);
      scene.add(l);
    }
    const black = 0x191820,
      red = 0xe32314;
    function add(g: T.BufferGeometry, color: number, y: number, z = 0) {
      const m = new T.Mesh(
        g,
        new T.MeshStandardMaterial({ color, roughness: 0.39, metalness: 0.22 }),
      );
      m.position.set(0, y, z);
      mic.add(m);
      return m;
    }
    add(new T.CylinderGeometry(0.49, 0.31, 2.8, 64), black, -0.74);
    add(new T.CylinderGeometry(0.49, 0.49, 0.18, 64), red, 0.41);
    add(new T.CylinderGeometry(0.33, 0.32, 0.12, 64), 0xffd900, -1.97);
    add(new T.SphereGeometry(0.857, 64, 48), black, 1.25);
    const start = mic.children.length;
    for (let i = 0; i < 42; i++) {
      const mesh = add(new T.TorusGeometry(0.86, 0.012, 6, 64), 0x878791, 1.25);
      mesh.rotation.y = (i * Math.PI) / 42;
      const a = (i * Math.PI) / 42;
      add(
        new T.TorusGeometry(0.86 * Math.sin(a), 0.013, 6, 64),
        0x858590,
        1.25 + 0.86 * Math.cos(a),
      ).rotation.x = Math.PI / 2;
    }
    // Batch the static grille wires by material into two draw calls.
    const wires = mic.children.slice(start) as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >[];
    for (const parity of [0, 1]) {
      const group = wires.filter((_, i) => i % 2 === parity);
      const merged = mergeGeometries(
        group.map((m) => {
          m.updateMatrix();
          return m.geometry.applyMatrix4(m.matrix);
        }),
      );
      mic.add(new T.Mesh(merged, group[0].material));
      group.forEach((m, i) => {
        mic.remove(m);
        m.geometry.dispose();
        if (i) m.material.dispose();
      });
    }
    add(new T.CylinderGeometry(0.91, 0.91, 0.16, 64), black, 1.25);
    add(new T.CylinderGeometry(0.92, 0.92, 0.04, 64), 0xffd400, 1.25);
    add(new T.BoxGeometry(0.2, 0.52, 0.06), 0x050505, -0.43, 0.44);
    add(new T.BoxGeometry(0.15, 0.21, 0.09), red, -0.33, 0.47);
    let frame = 0,
      visible = false;
    const draw = () => renderer.render(scene, camera);
    let last = 0;
    function animate(t: number) {
      if (t - last < 32) {
        frame = requestAnimationFrame(animate);
        return;
      }
      last = t;
      mic.rotation.z = 0.48 + 0.12 * Math.sin(t / 900);
      mic.position.y = 0.11 * Math.cos(t / 560);
      draw();
      frame = requestAnimationFrame(animate);
    }
    mic.rotation.z = 0.5;
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !reduced) frame = requestAnimationFrame(animate);
    });
    obs.observe(c);
    const resize = new ResizeObserver(() => {
      renderer.setSize(c.clientWidth * 1.5, c.clientHeight * 1.5, false);
      camera.aspect = c.clientWidth / c.clientHeight;
      camera.updateProjectionMatrix();
      draw();
    });
    resize.observe(c);
    c.onpointermove = (e) => {
      mic.rotation.y = (e.offsetX / c.clientWidth - 0.5) * 5;
      if (reduced) draw();
    };
    return () => {
      cancelAnimationFrame(frame);
      obs.disconnect();
      resize.disconnect();
      mic.children.forEach((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [reduced]);
  return fallback ? (
    <MicVocal size={150} />
  ) : (
    <canvas aria-label="Interactive 3D microphone" ref={ref} />
  );
}
