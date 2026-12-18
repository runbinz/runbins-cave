import { useRef, useState, useEffect } from "react";

type Point = { x: number; y: number };
type Stop = Point & { id: string; title: string };
export type Walker = { go: (target: Point, arrive?: () => void) => void };
const facts = [
  "hi, i'm runbin!",
  "i code in go & python.",
  "i study cs in boston!",
  "i've competed in ICPC!",
  "try the tiny computer!",
];
const directions: Record<string, number[]> = {
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
};
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
function floor({ x, y }: Point) {
  return { x: clamp(x, 11, 90), y: clamp(y, 63, 91) };
}

export default function Penguin({
  controller,
  stops,
  visit,
  paused,
}: {
  controller: React.MutableRefObject<Walker | null>;
  stops: readonly Stop[];
  visit: (s: Stop) => void;
  paused: boolean;
}) {
  const bird = useRef<HTMLButtonElement>(null);
  const [message, say] = useState<string | null>(facts[0]);
  const [near, setNear] = useState<Stop>();
  const fact = useRef(0);
  const position = useRef({ x: 50, y: 81 });
  const jump = useRef(() => {});
  useEffect(() => {
    if (paused) return;
    const el = bird.current!;
    const scene = el.parentElement!;
    const viewport = scene.parentElement!;
    const keys = new Set<string>();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let goal: Point | undefined, arrive: (() => void) | undefined;
    let frame = 0,
      last = 0,
      timer = 0;
    // Integrate in scene heights per second (100 units = one screen).
    let vx = 0,
      vy = 0;
    let closest: Stop | undefined;
    function proximity() {
      const { x, y } = position.current;
      closest = stops.find((s) => Math.hypot((x - s.x) * 1.6, y - s.y) < 11);
      setNear(closest);
    }
    proximity();
    function hop() {
      if (!frame) el.dataset.face = "front";
      clearTimeout(timer);
      el.classList.remove("hop");
      void el.offsetWidth;
      el.classList.add("hop");
      timer = window.setTimeout(() => el.classList.remove("hop"), 650);
    }
    jump.current = hop;
    function stop() {
      keys.clear();
      vx = vy = 0;
      goal = undefined;
      arrive = undefined;
      cancelAnimationFrame(frame);
      frame = 0;
      el.classList.remove("walking");
      el.dataset.face = "front";
    }
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const ratio = scene.offsetWidth / scene.offsetHeight;
      const p = position.current;
      let dx = 0,
        dy = 0;
      if (goal) {
        dx = (goal.x - p.x) * ratio;
        dy = goal.y - p.y;
      } else {
        for (const key of Array.from(keys)) {
          dx += directions[key][0];
          dy += directions[key][1];
        }
      }
      const distance = Math.hypot(dx, dy);
      // Ease into each turn. Brake as the destination approaches so
      // even a short click ends without overshooting the target.
      const speed = goal ? Math.min(55, Math.sqrt(2 * 155 * distance)) : 30;
      const scale = distance ? speed / distance : 0;
      const targetX = dx * scale,
        targetY = dy * scale;
      const change = Math.hypot(targetX - vx, targetY - vy);
      const acceleration = goal ? 235 : distance ? 185 : 225;
      const blend = change ? Math.min(1, (acceleration * dt) / change) : 1;
      vx += (targetX - vx) * blend;
      vy += (targetY - vy) * blend;
      const velocity = Math.hypot(vx, vy);
      if (!goal && !distance && velocity < 0.1) {
        stop();
        return;
      }
      const done =
        goal && (distance <= Math.max(0.06, velocity * dt) || reduced.matches);
      const next =
        done && goal
          ? goal
          : floor({
              x: p.x + (vx * dt) / ratio,
              y: p.y + vy * dt,
            });
      el.classList.toggle("walking", next.x !== p.x || next.y !== p.y);
      if (velocity > 1)
        el.dataset.face =
          Math.abs(vx) > Math.abs(vy)
            ? vx < 0
              ? "left"
              : "right"
            : vy < 0
              ? "back"
              : "front";
      position.current = next;
      el.style.left = next.x + "%";
      el.style.top = next.y + "%";
      const offset = (next.x / 100) * scene.offsetWidth - viewport.scrollLeft;
      const margin = Math.min(155, viewport.clientWidth * 0.4);
      // When the user pans away, let the penguin walk into view.
      if (
        (!goal || (offset > 0 && offset < viewport.clientWidth)) &&
        (offset < margin || offset > viewport.clientWidth - margin)
      )
        viewport.scrollLeft +=
          offset - clamp(offset, margin, viewport.clientWidth - margin);
      proximity();
      if (done) {
        const action = arrive;
        stop();
        action?.();
      } else frame = requestAnimationFrame(tick);
    }
    function start() {
      el.dataset.travel = goal ? "auto" : "manual";
      say(null);
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    controller.current = {
      go(target, then) {
        keys.clear();
        goal = floor(target);
        arrive = then;
        start();
      },
    };
    function down(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector("dialog[open]")
      )
        return;
      const key = e.key.toLowerCase();
      if (Object.hasOwn(directions, key)) {
        e.preventDefault();
        goal = undefined;
        arrive = undefined;
        keys.add(key);
        if (document.activeElement instanceof HTMLButtonElement)
          document.activeElement.blur();
        start();
      } else if (key === "e" && closest && !e.repeat) {
        visit(closest);
      } else if (
        key === " " &&
        !(
          e.target instanceof HTMLButtonElement &&
          e.target.matches(":focus-visible")
        )
      ) {
        e.preventDefault();
        if (!e.repeat) hop();
      }
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.key.toLowerCase());
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      clearTimeout(timer);
      el.classList.remove("hop");
      controller.current = null;
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
    };
  }, [controller, paused, stops, visit]);
  return (
    <button
      ref={bird}
      className="penguin"
      aria-label="Pet the penguin for a fact"
      onClick={(e) => {
        e.stopPropagation();
        if (
          near &&
          !message &&
          e.target instanceof Element &&
          e.target.closest(".speech")
        ) {
          visit(near);
          return;
        }
        jump.current();
        say(facts[++fact.current % facts.length]);
      }}
    >
      {(message || near) && (
        <span
          className={message ? "speech" : "speech prompt"}
          aria-live="polite"
        >
          {message || (
            <>
              <span className="key">E · </span>
              {near?.title}
            </>
          )}
        </span>
      )}
      <span className="sprite">
        <Sprite />
      </span>
    </button>
  );
}

// A 48-unit sprite. Separate joints keep the silhouette crisp in each pose.
function Sprite() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" shapeRendering="crispEdges">
      <g fill="#251e25" stroke="#100f19" strokeWidth="1.5">
        <g className="feet" fill="#f8b122">
          <path d="M13 44h8v3H11v-2h2z" />
          <path d="M27 44h8v1h2v2H27z" />
        </g>
        <g className="body">
          <g className="flippers">
            <path
              className="flipper"
              d="M15 21h-5v2H8v3H6v5H5v6H4v5h3v-1h2v-2h2v-2h2z"
            />
            <path
              className="flipper"
              d="M33 21h5v2h2v3h2v5h1v6h1v5h-3v-1h-2v-2h-2v-2h-2z"
            />
          </g>
          <path d="M15 19h18v3h2v5h1v7h1v9h-1v2h-2v1H14v-1h-2v-2h-1V32h1v-6h1v-4h2z" />
          <g className="front">
            <path
              fill="#cac8cb"
              d="M21 28h6v2h2v3h1v2h1v4h1v7H16v-7h1v-4h1v-2h1v-3h2z"
            />
            <path
              stroke="none"
              fill="#948f99"
              d="M22 30h1v2h-1zM25 29h1v2h1v1h-1v-1h-1zM20 34h1v3h-1zM24 34h1v2h1v1h-1v-1h-1zM28 35h1v3h-1zM19 39h1v2h1v1h-1v-1h-1zM23 38h1v3h-1zM26 40h1v2h1v1h-1v-1h-1zM29 40h1v2h-1zM22 43h1v2h-1z"
            />
          </g>
          <g className="profile">
            <path fill="#cac8cb" d="M32 30h2v4h2v10h-2v1h-6V35h2v-3h2z" />
            <path
              className="side-wing"
              d="M22 25h4v3h1v6h-2v3h-3v2h-3v1h-4v-3h1v-4h2v-4h2v-2h2z"
            />
          </g>
          <g className="head">
            <path d="M18 2h12v1h4v2h3v2h2v3h1v3h1v5h-1v2h-2v2h-3v2h-4v1H17v-1h-4v-2h-3v-2H8v-2H7v-5h1v-3h1V7h2V5h3V3h4z" />
            <path
              fill="#51444e"
              stroke="none"
              d="M18 3h8v1h-8v1h-4V4h4zM11 6h3v1h-3z"
            />
            <g className="front">
              <path
                fill="#fffefa"
                strokeWidth="1"
                d="M15 7h5v1h2v2h1v3h2v-3h1V8h2V7h5v1h2v2h1v2h1v10h-2v1h-2v1h-3v1H18v-1h-3v-1h-2v-1h-2V12h1v-2h1V8h2z"
              />
              <g className="eyes" stroke="none">
                {[15, 28].map((x) => (
                  <g key={x} transform={`translate(${x} 11)`}>
                    <path d="M1 0h3v1h1v3H4v1H1V4H0V1h1z" />
                    <path fill="white" d="M3 1h1v1H3z" />
                  </g>
                ))}
              </g>
              <path
                className="closed"
                fill="none"
                d="M15 13v1h5v-1m8 0v1h5v-1"
              />
              <path
                fill="#e7ad00"
                strokeWidth="1"
                d="M21 16h6v3h-1v2h-4v-2h-1z"
              />
              <path
                fill="#ffe415"
                strokeWidth="1"
                d="M23 14h2v1h1v1h1v1h-1v1h-4v-1h-1v-1h1v-1h1z"
              />
            </g>
            <g className="profile">
              <path
                fill="#fffefa"
                d="M32 7h4v1h2v2h1v3h1v6h-2v3h-3v2h-5v1h-5V13h1v-3h2V8h4z"
              />
              <path fill="#ffe415" d="M39 14h2v1h2v1h2v2h-2v1h-4z" />
              <path d="M31 12h3v3h-3z" />
              <path stroke="none" fill="white" d="M33 12h1v1h-1z" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
