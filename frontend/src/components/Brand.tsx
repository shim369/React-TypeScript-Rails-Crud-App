import type { AnimationItem } from "lottie-web";
import { useRef } from "react";
import { Link } from "react-router";
import logo from "../animations/logo.json";
import Lottie from "./Lottie";

/** The logo spins once when `spinOnLoad` is set, and for as long as it is hovered. */
function Brand({ spinOnLoad = false }: { spinOnLoad?: boolean }) {
  const animation = useRef<AnimationItem | null>(null);

  const setLoop = (loop: boolean) => {
    const item = animation.current;
    if (!item) return;
    item.loop = loop;
    if (loop) item.play();
  };

  return (
    <Link
      className="brand"
      to="/"
      aria-label="React × Rails home"
      onMouseEnter={() => setLoop(true)}
      onMouseLeave={() => setLoop(false)}
    >
      <span className="mark">
        <Lottie
          animation={logo}
          loop={false}
          onReady={(item) => {
            animation.current = item;
            if (spinOnLoad) item?.play();
          }}
        />
      </span>
      <span>
        React <b>×</b> Rails
      </span>
    </Link>
  );
}

export default Brand;
