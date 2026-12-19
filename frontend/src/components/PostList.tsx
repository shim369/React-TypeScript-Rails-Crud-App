import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { errorMessages } from "../api/client";
import { deletePost, fetchPosts } from "../api/posts";
import type { Post, PostPage } from "../types/post";
import { PlusIcon } from "./icons";
import Pagination from "./Pagination";
import PostCard from "./PostCard";
import PostImage from "./PostImage";
import Reveal from "./Reveal";
import SearchBox from "./SearchBox";
import { useToast } from "./Toast";

const REMOVE_ANIMATION_MS = 380;

/** The search and the page live in the URL, so Back, reload and sharing work. */
function listUrl(query: string, page = 1) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  return { pathname: "/", search: params.toString(), hash: "#posts" };
}

function PostList() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const page = Number(params.get("page")) || 1;

  const [result, setResult] = useState<(PostPage & { query: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [removing, setRemoving] = useState<number[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts({ query, page }, controller.signal)
      .then((loaded) => {
        // Kept with its query: the old result stays on screen while the next one loads.
        setResult({ ...loaded, query });
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(errorMessages(reason)[0]!);
      });
    return () => controller.abort();
  }, [query, page, attempt]);

  const reload = () => setAttempt((n) => n + 1);

  const handleDelete = async (post: Post) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post.id);
    } catch (reason) {
      toast(errorMessages(reason)[0]!);
      return;
    }
    setRemoving((ids) => [...ids, post.id]);
    toast("Post deleted");
    window.setTimeout(reload, REMOVE_ANIMATION_MS);
  };

  const posts = error ? undefined : result?.posts;

  return (
    <section className="posts" id="posts">
      <div className="wrap">
        <Reveal className="sec-h">
          <div>
            <div className="kicker">Latest posts</div>
            <h2>Fresh from the API</h2>
            <div className="count" role="status">
              {error && "The API is not available"}
              {!error && !result && "Loading posts…"}
              {!error && result && (
                <>
                  {result.total} {result.query ? "result" : "post"}
                  {result.total === 1 ? "" : "s"} {result.query ? `for “${result.query}”` : "· sorted by newest"}{" "}
                  <span className="live">Live API</span>
                </>
              )}
            </div>
          </div>
          <div className="sec-acts">
            <SearchBox query={query} onSearch={(value) => void navigate(listUrl(value))} />
            <Link className="btn ghost" to="/posts/create">
              <PlusIcon />
              New Post
            </Link>
          </div>
        </Reveal>

        <div className="grid" aria-busy={!posts && !error}>
          {error && (
            <div className="empty" role="alert">
              <h3>Could not load the posts</h3>
              <p>{error}</p>
              <button type="button" className="btn ghost" onClick={reload}>
                Try again
              </button>
            </div>
          )}
          {!error && !posts && [0, 1, 2].map((i) => <div className="skeleton" key={i} />)}
          {posts?.length === 0 && (
            <div className="empty">
              <PostImage url={null} />
              {result?.query ? (
                <>
                  <h3>No posts found</h3>
                  <p>Try other words, or fewer of them.</p>
                  <Link className="btn ghost" to={listUrl("")}>
                    Show all posts
                  </Link>
                </>
              ) : (
                <>
                  <h3>No posts yet</h3>
                  <p>Write the first one — it only takes a minute.</p>
                  <Link className="btn grad" to="/posts/create">
                    Create a Post
                  </Link>
                </>
              )}
            </div>
          )}
          {posts?.map((post, i) => (
            <PostCard
              key={post.id}
              post={post}
              index={i}
              removing={removing.includes(post.id)}
              onDelete={(target) => void handleDelete(target)}
            />
          ))}
        </div>
        {posts && result && (
          <Pagination page={result.page} pages={result.pages} linkTo={(target) => listUrl(query, target)} />
        )}
      </div>
    </section>
  );
}

export default PostList;
