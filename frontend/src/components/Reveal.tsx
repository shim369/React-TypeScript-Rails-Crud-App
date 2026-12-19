import type { CSSProperties, HTMLAttributes } from "react";
import { useEffect, useRef, useState } from "react";

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "span" | "h1" | "p" | "article";
  /** Seconds to wait before the element fades in. */
  delay?: number;
}

/** Fades its content in the first time it is scrolled into view. */
function Reveal({ as = "div", delay = 0, className = "", style, ...props }: RevealProps) {
  // Typed as one tag so that the ref and the handlers type-check.
  const Tag = as as "div";
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"hidden" | "in" | "done">("hidden");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setState("in");
        observer.disconnect();
      },
      { threshold: 0.12 }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      {...props}
      ref={ref}
      // Removed when finished, so that the element's own transitions apply again.
      data-reveal={state === "done" ? undefined : ""}
      className={`${className} ${state === "in" ? "in" : ""}`.trim()}
      style={{ ...style, "--d": `${delay}s` } as CSSProperties}
      onTransitionEnd={(event) => {
        if (state === "in" && event.target === event.currentTarget) setState("done");
      }}
    />
  );
}

export default Reveal;
