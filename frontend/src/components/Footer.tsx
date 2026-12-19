import { Link } from "react-router";
import wave from "../animations/wave.json";
import Brand from "./Brand";
import Lottie from "./Lottie";

function Footer() {
  return (
    <footer>
      <Lottie className="wave" animation={wave} fit="none" />
      <div className="wrap">
        <Brand />
        <span>© 2026 shim369</span>
        <div className="r">
          <Link to="/">Home</Link>
          <Link to="/posts/create">New Post</Link>
          <a
            href="https://github.com/shim369/React-TypeScript-Rails-Crud-App"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
