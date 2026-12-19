import { useRef } from "react";
import { Link } from "react-router";
import hero from "../animations/hero.json";
import { useParallax } from "../hooks/useParallax";
import { ArrowDownIcon, PencilIcon } from "./icons";
import Lottie from "./Lottie";
import Reveal from "./Reveal";

const STACK = [
  { name: "React 19", color: "#61DAFB" },
  { name: "TypeScript", color: "#3178C6" },
  { name: "Rails 8.1 API", color: "#E5484D" },
  { name: "Active Storage", color: "#7C5CFF" },
];

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useParallax(ref);

  return (
    <section className="hero" ref={ref}>
      <div className="wrap">
        <div>
          <Reveal as="span" className="eyebrow">
            <em>CRUD</em> Create · Read · Update · Delete
          </Reveal>
          <Reveal as="h1" delay={0.08}>
            <span>Write it.</span>
            <span>Share it.</span>
            <span className="g">Shape it.</span>
          </Reveal>
          <Reveal as="p" className="lead" delay={0.16}>
            A lightweight post manager with titles, stories and images — React + TypeScript on the front, a Rails API
            on the back.
          </Reveal>
          <Reveal className="ctas" delay={0.24}>
            <Link className="btn grad" to="/posts/create">
              <PencilIcon />
              Create a Post
            </Link>
            <Link className="btn ghost" to="/#posts">
              Browse posts
              <ArrowDownIcon />
            </Link>
          </Reveal>
          <Reveal className="stack" delay={0.32}>
            {STACK.map(({ name, color }) => (
              <span className="chip" key={name}>
                <span className="dot" style={{ background: color }} />
                {name}
              </span>
            ))}
          </Reveal>
        </div>

        <Reveal className="stage" delay={0.2} aria-hidden="true">
          <div className="layer" data-depth="14">
            <Lottie className="fill" animation={hero} />
          </div>
          <div className="layer" data-depth="30">
            <div className="float-chip chip-saved">
              <span className="ico ico-saved">
                <svg width="14" height="14" viewBox="0 0 14 14">
                  <path
                    d="M3 7l3 3 5-6"
                    fill="none"
                    stroke="#3DDC84"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>
                <strong>Post saved</strong>
                <small>201 Created</small>
              </span>
            </div>
            <div className="float-chip chip-image">
              <span className="ico ico-image">
                <svg width="14" height="14" viewBox="0 0 14 14">
                  <path d="M2 11l3.5-4 2.5 2.5 2-2.5 2 4z" fill="#fff" />
                </svg>
              </span>
              <span>
                <strong>image.png</strong>
                <span className="bar">
                  <i />
                </span>
              </span>
            </div>
            <div className="float-chip api chip-api">
              <em>GET</em>/api/posts
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Hero;
