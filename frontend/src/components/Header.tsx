import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { logOut } from "../api/auth";
import { errorMessages } from "../api/client";
import { useAuth } from "./Auth";
import Brand from "./Brand";
import { PlusIcon } from "./icons";
import { useToast } from "./Toast";

function Header() {
  const { pathname, hash } = useLocation();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogOut = async () => {
    try {
      await logOut();
    } catch (error) {
      toast(errorMessages(error)[0]!);
      return;
    }
    void navigate("/");
    setUser(null);
    toast("Logged out");
  };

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
          {user && (
            <>
              <span className="who">{user.name}</span>
              <button type="button" className="lnk keep" onClick={() => void handleLogOut()}>
                Log out
              </button>
            </>
          )}
          {user === null && (
            <Link className={`lnk keep ${pathname === "/login" ? "on" : ""}`} to="/login">
              Log in
            </Link>
          )}
          <Link className="btn light" to="/posts/create">
            <PlusIcon />
            <span className="btn-text">New Post</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
