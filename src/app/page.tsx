"use client";
import { useState, useRef, useEffect } from "react";
import {
  Menu,
  X,
  Images,
  Monitor,
  BookOpen,
  Mail,
  ArrowUpRight,
  MoveHorizontal,
  MountainSnow,
  ChevronRight,
} from "lucide-react";


const sections = [
  {
    id: "about",
    title: "about me",
    Icon: Images,
    x: 14,
    y: 15,
    width: 18,
    height: 21,
  },
  {
    id: "projects",
    title: "projects",
    Icon: Monitor,
    x: 14,
    y: 59,
    width: 23,
    height: 22,
  },
  {
    id: "experience",
    title: "experience",
    Icon: BookOpen,
    x: 81,
    y: 16,
    width: 16,
    height: 46,
  },
  {
    id: "contact",
    title: "contact",
    Icon: Mail,
    x: 93,
    y: 61,
    width: 10,
    height: 22,
  },
] as const;
type Section = (typeof sections)[number]["id"];
const projects = [
  [
    "EventFlow",
    "eventflow",
    "I built a pipeline that tracks shopping activity and lets you replay events that failed to process.",
  ],
  [
    "DistCache",
    "mini-distributed-cache",
    "A Python simulation of how cached data moves when servers join or leave a cluster.",
  ],
  [
    "Relay",
    "relay",
    "A small Go service that queues background jobs and lets you check on them by ID.",
  ],
];
const github = "https://github.com/runbinz";
const links = [
  ["runbin1000@gmail.com", "mailto:runbin1000@gmail.com"],
  ["GitHub", github],
  ["LinkedIn", "https://www.linkedin.com/in/runbin/"],
  ["Instagram", "https://www.instagram.com/runbinz/"],
];
function Panel({ id }: { id: Section }) {
  switch (id) {
    case "about":
      return (
        <>
          <h3>hey, i’m Runbin Zhou!</h3>
          <p>
            I study computer science at Boston University, with a minor in
            business administration.
          </p>
          <p>
            I like figuring out how servers work together and what happens when
            one of them goes down.
          </p>
          <p>
            I also enjoy a good programming contest. My teammates and I solved
            four problems in five hours at the ICPC regional in 2026.
          </p>
        </>
      );
    case "projects":
      return (
        <>
          {projects.map(([name, path, desc]) => (
            <a className="row" key={path} href={github + "/" + path}>
              <strong>
                {name}
                <ArrowUpRight />
              </strong>
              {desc}
            </a>
          ))}
          <a className="more" href={github}>
            more on github <ArrowUpRight />
          </a>
        </>
      );
    case "experience":
      return (
        <>
          <article>
            <small>Incoming · Summer 2027</small>
            <h3>Amazon</h3>I&apos;ll be joining the Seattle team as a software
            development engineer intern.
          </article>
          <article>
            <small>May – July 2026</small>
            <h3>IBM</h3>As an application developer intern, I automated data
            entry for over 500 financial documents.
          </article>
          <article>
            <small>March – May 2026</small>
            <h3>Deepiri</h3>I built a bot that opens pull requests to update
            dependencies after each release.
          </article>
        </>
      );
    case "contact":
      return (
        <>
          <p>Want to build something together or just say hi?</p>
          {links.map(([name, url]) => (
            <a key={url} className="row" href={url}>
              <strong>
                {name}
                <ArrowUpRight />
              </strong>
            </a>
          ))}
        </>
      );
  }
}

export default function Home() {
  const [panel, open] = useState<Section | "menu" | null>(null);
  const room = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = sections.find((s) => s.id === panel);
  useEffect(() => {
    const center = () => {
      const el = room.current!;
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    };
    center();
    window.addEventListener("resize", center);
    if (location.hash === "#contact") {
      open("contact");
      history.replaceState(null, "", "/");
    }
    return () => window.removeEventListener("resize", center);
  }, []);
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.querySelector("button")?.focus();
    } else dialog.current?.close();
  }, [panel]);
  return (
    <main>
      <header>
        <h1>
          <MountainSnow strokeWidth={1.65} />
          runbin&apos;s cave
        </h1>
        <button className="glass" onClick={() => open("menu")}>
          <Menu />
          menu
        </button>
      </header>
      <div className="viewport" ref={room}>
        <div className="scene">
          <div className="snow" aria-hidden="true">
            {Array.from({ length: 55 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: -((i * 7.17) % 12) + "s",
                  animationDuration: 6 + (i % 8) + "s",
                }}
              />
            ))}
          </div>
          {sections.map(({ id, title, Icon, x, y, width, height }) => (
            <button
              key={id}
              className={"spot " + id}
              style={{ left: x + "%", top: y + "%" }}
              onClick={() => open(id)}
            >
              <span
                className="target"
                style={{ width: width + "cqw", height: height + "cqh" }}
              />
              <span className="tag glass">
                <Icon />
                {title}
              </span>
              <span className="marker" />
            </button>
          ))}
        </div>
      </div>
      <footer>
        <span>
          click an object to explore
        </span>
        <span>
          <MoveHorizontal />
          swipe to explore
        </span>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="title"
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) open(null);
        }}
      >
        <div className="paper" key={panel}>
          <div className="heading">
            <h2 id="title">
              {selected ? <selected.Icon /> : <MountainSnow />}
              {selected?.title ?? "runbin's cave"}
            </h2>
            <button aria-label="Close" onClick={() => open(null)}>
              <X />
            </button>
          </div>
          {selected ? (
            <Panel id={selected.id} />
          ) : (
            sections.map(({ id, title, Icon }) => (
              <button key={id} className="row" onClick={() => open(id)}>
                <Icon />
                {title}
                <ChevronRight />
              </button>
            ))
          )}
        </div>
      </dialog>
    </main>
  );
}
