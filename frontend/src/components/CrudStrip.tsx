import type { AnimationItem } from "lottie-web";
import { useEffect, useRef } from "react";
import createIcon from "../animations/crud-create.json";
import deleteIcon from "../animations/crud-delete.json";
import readIcon from "../animations/crud-read.json";
import updateIcon from "../animations/crud-update.json";
import Lottie from "./Lottie";
import Reveal from "./Reveal";

const ITEMS = [
  { title: "Create", text: "Title, text & image", api: "POST /api/posts", icon: createIcon, color: "rgba(97,218,251,.12)" },
  { title: "Read", text: "Browse every post", api: "GET /api/posts/:id", icon: readIcon, color: "rgba(156,133,255,.14)" },
  { title: "Update", text: "Edit in seconds", api: "PATCH /api/posts/:id", icon: updateIcon, color: "rgba(255,181,71,.13)" },
  { title: "Delete", text: "With confirmation", api: "DELETE /api/posts/:id", icon: deleteIcon, color: "rgba(255,122,126,.13)" },
];

function CrudStrip() {
  const ref = useRef<HTMLElement>(null);
  const animations = useRef<(AnimationItem | null)[]>([]);

  // Play the icons one after another when the strip scrolls into view.
  useEffect(() => {
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        ITEMS.forEach((_, i) => {
          timers.push(window.setTimeout(() => animations.current[i]?.goToAndPlay(0, true), 350 + i * 260));
        });
      },
      { threshold: 0.6 }
    );
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <section className="crud" aria-label="What you can do" ref={ref}>
      <div className="wrap">
        {ITEMS.map(({ title, text, api, icon, color }, i) => (
          <Reveal
            className="cc"
            delay={i * 0.08}
            key={title}
            onMouseEnter={() => animations.current[i]?.goToAndPlay(0, true)}
          >
            <div className="ic" style={{ background: color }}>
              <Lottie
                animation={icon}
                loop={false}
                onReady={(item) => {
                  animations.current[i] = item;
                }}
              />
            </div>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
              <code>{api}</code>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default CrudStrip;
