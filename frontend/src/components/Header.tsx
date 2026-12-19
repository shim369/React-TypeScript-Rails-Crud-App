import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import Brand from "./Brand";
import { PlusIcon } from "./icons";

function Header() {
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onPosts = pathname === "/" && hash === "#posts";
  const onHome = pathname === "/" && !onPosts;

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap">
        <Brand spinOnLoad />
        <nav className="links" aria-label="Main">
          <Link className={`lnk ${onHome ? "on" : ""}`} to="/">
            Home
          </Link>
          <Link className={`lnk ${onPosts ? "on" : ""}`} to="/#posts">
            Posts
          </Link>
          <Link className="btn light" to="/posts/create">
            <PlusIcon />
            New Post
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
