import { Link } from "react-router";
import { excerpt, formatDate } from "../lib/format";
import type { Post } from "../types/post";
import { useAuth } from "./Auth";
import { ArrowRightIcon, EditIcon, TrashIcon } from "./icons";
import PostImage from "./PostImage";
import Reveal from "./Reveal";

interface PostCardProps {
  post: Post;
  index: number;
  removing: boolean;
  onDelete: (post: Post) => void;
}

function PostCard({ post, index, removing, onDelete }: PostCardProps) {
  const { user } = useAuth();
  const href = `/posts/${post.id}`;

  return (
    <Reveal as="article" className={`card ${removing ? "removing" : ""}`} delay={(index % 3) * 0.08}>
      <Link className={`thumb ${post.image_url ? "" : "no-image"}`} to={href} aria-hidden="true" tabIndex={-1}>
        <PostImage url={post.image_url} />
      </Link>
      <div className="body">
        <div className="meta">
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
          <span>·</span>
          <span>{post.author?.name ?? `#${post.id}`}</span>
        </div>
        <h3>
          <Link to={href}>{post.title}</Link>
        </h3>
        <p>{excerpt(post.content)}</p>
        <div className="foot">
          <Link className="more" to={href} aria-label={`Read more: ${post.title}`}>
            Read more{" "}
            <span className="arr">
              <ArrowRightIcon />
            </span>
          </Link>
          {user && user.id === post.author?.id && (
            <span className="acts">
              <Link to={`${href}/edit`} aria-label={`Edit: ${post.title}`}>
                <EditIcon />
              </Link>
              <button
                type="button"
                aria-label={`Delete: ${post.title}`}
                disabled={removing}
                onClick={() => onDelete(post)}
              >
                <TrashIcon />
              </button>
            </span>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export default PostCard;
