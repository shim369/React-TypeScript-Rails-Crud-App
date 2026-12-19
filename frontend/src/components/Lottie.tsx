import type { AnimationItem } from "lottie-web";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/motion";

interface LottieProps {
  animation: object;
  className?: string;
  /** Loops while on screen. When false, the parent plays it through onReady. */
  loop?: boolean;
  fit?: string;
  onReady?: (animation: AnimationItem | null) => void;
}

/** Decorative animation. Shows a still frame when reduced motion is requested. */
function Lottie({ animation, className, loop = true, fit = "xMidYMid meet", onReady }: LottieProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    const container = ref.current!;
    const reduced = prefersReducedMotion();
    let item: AnimationItem | undefined;
    let observer: IntersectionObserver | undefined;
    let cancelled = false;

    // The light build has no expression support, and so no eval().
    void import("lottie-web/build/player/lottie_light.js").then(({ default: lottie }) => {
      if (cancelled) return;
      const loaded = lottie.loadAnimation({
        container,
        renderer: "svg",
        loop,
        autoplay: false,
        animationData: animation,
        rendererSettings: { preserveAspectRatio: fit },
      });
      item = loaded;

      if (reduced) {
        const showStill = () => loaded.goToAndStop(Math.floor(loaded.totalFrames / 2), true);
        if (loaded.isLoaded) showStill();
        else loaded.addEventListener("DOMLoaded", showStill);
        return;
      }
      if (loop) {
        observer = new IntersectionObserver(
          ([entry]) => (entry?.isIntersecting ? loaded.play() : loaded.pause()),
          { rootMargin: "100px" }
        );
        observer.observe(container);
      }
      onReadyRef.current?.(loaded);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      item?.destroy();
      onReadyRef.current?.(null);
    };
  }, [animation, loop, fit]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}

export default Lottie;
