import { useEffect, useState } from "react";
import { Link } from "react-router";
import { errorMessages } from "../api/client";
import { deletePost, fetchPosts } from "../api/posts";
import type { Post } from "../types/post";
import { PlusIcon } from "./icons";
import PostCard from "./PostCard";
import PostImage from "./PostImage";
import Reveal from "./Reveal";
import { useToast } from "./Toast";

const REMOVE_ANIMATION_MS = 380;

function PostList() {
  const toast = useToast();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [removing, setRemoving] = useState<number[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(controller.signal)
      .then(setPosts)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(errorMessages(reason)[0]!);
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  const handleDelete = async (post: Post) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post.id);
    } catch (reason) {
      toast(errorMessages(reason)[0]!);
      return;
    }
    setRemoving((ids) => [...ids, post.id]);
    window.setTimeout(() => {
      setPosts((current) => current?.filter(({ id }) => id !== post.id) ?? null);
      toast("Post deleted");
    }, REMOVE_ANIMATION_MS);
  };

  return (
    <section className="posts" id="posts">
      <div className="wrap">
        <Reveal className="sec-h">
          <div>
            <div className="kicker">Latest posts</div>
            <h2>Fresh from the API</h2>
            <div className="count">
              {error && "The API is not available"}
              {!error && !posts && "Loading posts…"}
              {!error && posts && (
                <>
                  {posts.length} post{posts.length === 1 ? "" : "s"} · sorted by newest <span className="live">Live API</span>
                </>
              )}
            </div>
          </div>
          <Link className="btn ghost" to="/posts/create">
            <PlusIcon />
            New Post
          </Link>
        </Reveal>

        <div className="grid" aria-live="polite" aria-busy={!posts && !error}>
          {error && (
            <div className="empty" role="alert">
              <h3>Could not load the posts</h3>
              <p>{error}</p>
              <button type="button" className="btn ghost" onClick={retry}>
                Try again
              </button>
            </div>
          )}
          {!error && !posts && [0, 1, 2].map((i) => <div className="skeleton" key={i} />)}
          {!error && posts?.length === 0 && (
            <div className="empty">
              <PostImage url={null} />
              <h3>No posts yet</h3>
              <p>Write the first one — it only takes a minute.</p>
              <Link className="btn grad" to="/posts/create">
                Create a Post
              </Link>
            </div>
          )}
          {!error &&
            posts?.map((post, i) => (
              <PostCard
                key={post.id}
                post={post}
                index={i}
                removing={removing.includes(post.id)}
                onDelete={(target) => void handleDelete(target)}
              />
            ))}
        </div>
      </div>
    </section>
  );
}

export default PostList;
