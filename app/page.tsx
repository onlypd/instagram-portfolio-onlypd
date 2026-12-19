"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  AudioLines,
  Play,
  Menu,
  X,
  Pause,
  Copy,
  Check,
} from "lucide-react";
import Lenis from "lenis";
import { useMarquee } from "./marquee";
import { useEffects } from "./effects";
import dynamic from "next/dynamic";
const Mic = dynamic(() => import("./mic"), { ssr: false });
const ig = "https://www.instagram.com/onlypd__/";
const reels = [
  ["DeWwgdANvX9", "Paape in real life", "Character"],
  ["DfKPTMTNb9k", "Shonty Bhaiya", "Character"],
  ["DfPhIpRtnyj", "Mimicry challenge", "Mimicry"],
  ["DfcSFLiNIf1", "Paape & Maths Teacher", "Character"],
  ["Dgz7xddSbMi", "Bigg Boss voices", "Mimicry"],
  ["Df44CZZtKQ3", "Paape talks GTA 6", "Comedy"],
  ["DgX281eyU_n", "Paape in love", "Comedy"],
  ["DfuQ4HYNPDo", "Mehndi classes", "Comedy"],
  ["Dgm27jVMlwu", "Paape meets Apurva", "Comedy"],
  ["Dg-Qlxtymwm", "Ticket mil jaati?", "Comedy"],
  ["DgF9tpoTIXw", "Nagma Bhabhi · @shaizaan_sr", "Collab"],
  ["DfUnPaJIW_f", "That one friend · @yourslock8", "Collab"],
];
const links = ["Work", "Voice Lab", "About"];
function Insta() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="17.5" cy="6.5" r=".4" />
    </svg>
  );
}
function Logo() {
  return (
    <a className="logo" href="#home">
      ONLYPD<span>✳︎</span>
    </a>
  );
}
export default function Page() {
  const [data, setData] = useState<{
    followers?: number;
    media?: Record<string, string>;
  }>({});
  const [menu, setMenu] = useState(false),
    [paused, setPaused] = useState(false),
    [filter, setFilter] = useState("All");
  const [active, select] = useState(0),
    [fail, error] = useState(false),
    [copied, copy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    contact = useRef<HTMLDialogElement>(null);
  const clips = reels
    .map(([code, name, type], i) => ({ code, name, type, i }))
    .filter((clip) => filter === "All" || clip.type === filter);
  const [reduced, setReduced] = useState(false);
  const { track, advance } = useMarquee(filter, clips.length, paused, reduced);
  useEffects(reduced);
  const [loadMic, setLoadMic] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadMic(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    observer.observe(document.getElementById("voice-lab")!);
    return () => observer.disconnect();
  }, []);
  function toggleEffects() {
    setReduced(!reduced);
    setPaused(!reduced);
  }
  useEffect(() => {
    if (reduced) return;
    const smooth = new Lenis({
      lerp: 0.095,
      autoRaf: true,
      anchors: true,
      prevent: (node) => !!node.closest("dialog"),
    });
    const lock = () =>
      document.querySelector("dialog[open]") ? smooth.stop() : smooth.start();
    const observer = new MutationObserver(lock);
    document
      .querySelectorAll("dialog")
      .forEach((node) =>
        observer.observe(node, { attributes: true, attributeFilter: ["open"] }),
      );
    return () => {
      observer.disconnect();
      smooth.destroy();
    };
  }, [reduced]);
  const [id, title, category] = reels[active];
  const [source, setSource] = useState("");
  function open(i: number) {
    select(i);
    error(false);
    setSource(data.media?.[reels[i][0]] || "");
    dialog.current?.showModal();
  }
  useEffect(() => {
    let live = true;
    async function update() {
      if (document.hidden) return;
      const d = await fetch("/api/instagram", { cache: "no-store" })
        .then((r) => r.json())
        .catch(() => ({}));
      if (live) setData(d);
    }
    update();
    const timer = setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const follower =
    data.followers === undefined
      ? "@onlypd__"
      : data.followers.toLocaleString("en-US") + " followers";
  return (
    <main id="home" className={reduced ? "still" : "motion"}>
      <div className="progress" aria-hidden="true" />
      <section className="top">
        <canvas className="fx" aria-hidden="true" />
        <header className="wrap">
          <Logo />
          <nav className={menu ? "visible" : ""}>
            {links.map((l) => (
              <a
                key={l}
                onClick={() => setMenu(false)}
                href={"#" + l.toLowerCase().replace(" ", "-")}
              >
                {l}
              </a>
            ))}
          </nav>
          <button
            className="fx-switch"
            onClick={toggleEffects}
            aria-label="Visual effects"
            aria-pressed={!reduced}
            title={reduced ? "Enable motion" : "Reduce motion"}
          >
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            FX {reduced ? "OFF" : "ON"}
          </button>
          <button
            className="btn"
            onClick={() => {
              setMenu(false);
              contact.current?.showModal();
            }}
          >
            Let's talk <ArrowUpRight />
          </button>
          <button
            className="menu"
            aria-label="Toggle navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="wrap hero">
          <div className="copy">
            <div className="label">
              <AudioLines strokeWidth={3} /> Voice artist & developer
            </div>
            <h1>
              ONLYPD<span>.</span>
            </h1>
            <h2>
              One guy.{" "}
              <em>
                Many voices.
                <svg viewBox="0 0 320 23">
                  <path
                    d="M1 18Q120 -8 318 7Q153 8 24 23L33 17Z"
                    fill="#ef3420"
                  />
                </svg>
              </em>
            </h2>
            <div className="buttons">
              <a href="#voice-lab" className="btn">
                <Play size={19} fill="currentColor" /> Hear my voice
              </a>
              <a href={ig} className="btn light" target="_blank">
                <Insta />
                {follower}
              </a>
            </div>
          </div>
          <div className="art">
            <div className="dots" />
            <a
              className="record"
              href={ig}
              target="_blank"
              aria-label="Visit @onlypd__ on Instagram"
            >
              <svg className="meter" aria-hidden="true" viewBox="0 0 500 500">
                {Array.from({ length: 84 }, (_, n) => (
                  <g
                    key={n}
                    transform={"rotate(" + (n * 360) / 84 + " 250 250)"}
                  >
                    <rect
                      x="247"
                      y="14"
                      width="6"
                      height="42"
                      rx="3"
                      fill={n % 7 === 0 ? "#fff7de" : "#ffda17"}
                      style={{
                        animationDelay: -((n * 0.113) % 1.4) + "s",
                        animationDuration: 450 + ((n * 237) % 420) + "ms",
                      }}
                    />
                  </g>
                ))}
              </svg>
              <img
                src="/portrait.webp"
                fetchPriority="high"
                alt="@onlypd__ Instagram profile picture"
              />
            </a>
            <svg className="bolt" viewBox="0 0 85 108">
              <path
                d="M41 4L4 63L36 56L26 104L81 32L48 39L73 5Z"
                stroke="black"
                strokeWidth="6"
                strokeLinejoin="round"
                fill="#fff9e9"
              />
            </svg>
            <svg className="lines" viewBox="0 0 90 90">
              <path d="M5 68L32 5L44 10L12 72ZM24 75L72 28L80 39L32 81ZM41 84L86 68L87 81L43 90Z" />
            </svg>
            <div className="bubble">YO!</div>
          </div>
        </div>
      </section>
      <div className="tape">
        <div>
          {[0, 1, 2, 3].map((n) => (
            <div key={n}>
              {[
                "Voice Acting",
                "Mimicry",
                "Character Voices",
                "Comedy",
                "Dubbing",
                "Development",
              ].map((s) => (
                <span key={s}>
                  <b>✳︎</b>
                  {s}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <section className="scene" id="work">
        <canvas className="fx" aria-hidden="true" />
        <div className="wrap block showcase">
          <div className="guide" aria-hidden="true">
            <img
              loading="lazy"
              decoding="async"
              className="pose"
              style={{ aspectRatio: "1145/1374" }}
              src="/point.webp"
              alt=""
            />
          </div>
          <div className="gallery">
            <div className="heading">
              <h3>
                Selected work<span>.</span>
              </h3>
              <div className="controls">
                <button
                  aria-label={paused ? "Play carousel" : "Pause carousel"}
                  onClick={() => setPaused((p) => !p)}
                >
                  {paused ? (
                    <Play size={18} fill="currentColor" />
                  ) : (
                    <Pause size={18} fill="currentColor" />
                  )}
                </button>
                <button
                  aria-label="Previous work"
                  onClick={() => advance.current(-1)}
                >
                  <ArrowLeft />
                </button>
                <button
                  aria-label="Next work"
                  onClick={() => advance.current(1)}
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
            <div className="filters">
              {["All", "Character", "Mimicry", "Comedy", "Collab"].map((s) => (
                <button
                  key={s}
                  aria-pressed={filter === s}
                  onClick={() => {
                    setFilter(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div
              className="viewport"
              aria-label="Selected reels"
              aria-roledescription="carousel"
              role="region"
            >
              <div className="track" ref={track}>
                {Array.from({ length: clips.length + 4 }, (_, index) => {
                  const { code, name, i } = clips[index % clips.length];
                  const clone = index >= clips.length;
                  return (
                    <button
                      key={code + index}
                      aria-hidden={clone || undefined}
                      tabIndex={clone ? -1 : 0}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => open(i)}
                    >
                      <div>
                        <img
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          src={"/" + code + ".jpg"}
                          alt=""
                        />
                        <i>
                          <Play size={18} fill="currentColor" />
                        </i>
                      </div>
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="scene" id="voice-lab">
        <canvas className="fx" aria-hidden="true" />
        <div className="wrap block split">
          <div className="booth" aria-hidden="true">
            <div className="sound" aria-hidden="true">
              {Array.from({ length: 29 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height:
                      14 +
                      Math.round(
                        80 *
                          Math.abs(Math.sin(i * 1.79)) *
                          Math.sin((i * Math.PI) / 28),
                      ) +
                      "%",
                    animationDelay: -i * 0.17 + "s",
                  }}
                />
              ))}
            </div>
            <img
              loading="lazy"
              decoding="async"
              className="pose"
              style={{ aspectRatio: "1024/1536" }}
              src="/voice.webp"
              alt=""
            />
            <span>♫</span>
            <span>♪</span>
          </div>
          <div className="playlist">
            <div className="labtitle">
              <h3>
                Voice lab<span>.</span>
              </h3>
              <div className="studio">
                {loadMic && <Mic reduced={reduced} />}
              </div>
            </div>
            <p>Pick a performance to hear the voice behind it.</p>
            {[0, 1, 2, 4].map((i) => (
              <button className="sample" key={i} onClick={() => open(i)}>
                <Play fill="currentColor" size={17} />
                {reels[i][1]}
                <AudioLines />
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="scene" id="about">
        <canvas className="fx" aria-hidden="true" />
        <div className="wrap block split">
          <div className="lounge" aria-hidden="true">
            <div className="sun" />
            <img
              loading="lazy"
              decoding="async"
              className="pose"
              style={{ aspectRatio: "1618/972" }}
              src="/sofa.webp"
              alt=""
            />
          </div>
          <div className="bio">
            <h3>
              Behind <br />
              the voice<span>.</span>
            </h3>
            <h2>Hey, I’m OnlyPD!</h2>
            <p>
              I’m a voice artist, developer and extrovert. I bring characters
              into real life, take on mimicry challenges and give videos a voice
              of their own.
            </p>
          </div>
        </div>
      </section>
      <footer className="scene">
        <canvas className="fx" aria-hidden="true" />
        <div className="wrap block">
          <div className="callout">
            <div className="invite">
              <h3>Need a voice?</h3>
              <button
                className="btn"
                onClick={() => contact.current?.showModal()}
              >
                Let's talk <ArrowUpRight />
              </button>
            </div>
            <div className="phone" aria-hidden="true">
              <img
                loading="lazy"
                decoding="async"
                className="pose"
                style={{ aspectRatio: "1254/1254" }}
                src="/call.webp"
                alt=""
              />
              <div className="bubble">Hello!</div>
            </div>
          </div>
          <div className="heading">
            <Logo />
            <a href={ig}>
              <Insta /> {follower}
            </a>
            <a href="#home" aria-label="Back to top">
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
      <dialog data-lenis-prevent="" ref={dialog} onClose={() => setSource("")}>
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {source && !fail ? (
          <video
            key={id}
            src={source}
            controls
            playsInline
            autoPlay
            onError={() => error(true)}
          />
        ) : (
          <a
            target="_blank"
            href={"https://www.instagram.com/reel/" + id + "/"}
          >
            <img alt={title} src={"/" + id + ".jpg"} />
          </a>
        )}
        <div className="pad">
          <small>{category}</small>
          <h2>{title}</h2>
          <a
            className="btn"
            target="_blank"
            href={"https://www.instagram.com/reel/" + id + "/"}
          >
            Watch on Instagram <ArrowUpRight />
          </a>
        </div>
      </dialog>
      <dialog data-lenis-prevent="" ref={contact}>
        <button
          className="close"
          aria-label="Close"
          onClick={() => contact.current?.close()}
        >
          <X />
        </button>
        <form
          className="pad"
          onChange={() => copy(false)}
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const msg =
              "Hey OnlyPD! I’m " +
              f.get("name") +
              ". I need a voice for " +
              f.get("brief") +
              "\nBudget & timeline: " +
              f.get("budget");
            try {
              await navigator.clipboard.writeText(msg);
              copy(true);
            } catch {
              window.prompt("Copy your brief", msg);
            }
          }}
        >
          <h2>Let's talk!</h2>
          <p>
            Copy your project brief, then paste it into an Instagram DM to
            @onlypd__.
          </p>
          <input required name="name" placeholder="Your name" />
          <textarea
            required
            name="brief"
            placeholder="Project description and voice style"
          />
          <input name="budget" required placeholder="Budget and timeline" />
          <button className="btn light">
            {copied ? <Check /> : <Copy />}
            {copied ? "Brief copied" : "Copy brief"}
          </button>
          <a href="https://ig.me/m/onlypd__" target="_blank" className="btn">
            Open Instagram DM <ArrowUpRight />
          </a>
        </form>
      </dialog>
    </main>
  );
}
