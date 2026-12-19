import { Link } from "react-router";
import plane from "../animations/plane.json";
import CrudStrip from "../components/CrudStrip";
import Hero from "../components/Hero";
import { PencilIcon } from "../components/icons";
import Lottie from "../components/Lottie";
import PostList from "../components/PostList";
import Reveal from "../components/Reveal";

function Home() {
  return (
    <main>
      <title>React × Rails — CRUD App</title>
      <Hero />
      <CrudStrip />
      <PostList />
      <section className="cta">
        <div className="wrap">
          <Reveal className="ctab">
            <div>
              <div className="kicker">Your turn</div>
              <h2>Have something to share?</h2>
              <p>
                Add a title, write your story and drop in an image — it goes straight to the Rails API and shows up here
                instantly.
              </p>
              <Link className="btn grad" to="/posts/create">
                <PencilIcon />
                Create a Post
              </Link>
            </div>
            <Lottie className="lt" animation={plane} />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

export default Home;
