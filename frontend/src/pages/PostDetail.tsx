import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { errorMessages } from "../api/client";
import { deletePost } from "../api/posts";
import { useAuth } from "../components/Auth";
import { EditIcon, TrashIcon } from "../components/icons";
import Page from "../components/Page";
import PostImage from "../components/PostImage";
import PostLoader from "../components/PostLoader";
import { useToast } from "../components/Toast";
import { formatDate } from "../lib/format";
import type { Post } from "../types/post";

function Detail({ post }: { post: Post }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    setDeleting(true);
    try {
      await deletePost(post.id);
    } catch (error) {
      toast(errorMessages(error)[0]!);
      setDeleting(false);
      return;
    }
    toast("Post deleted");
    void navigate("/#posts");
  };

  return (
    <Page title={post.title}>
      <div className="detail-bar">
        <div className="meta">
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
          <span>·</span>
          {post.author && (
            <>
              <span>by {post.author.name}</span>
              <span>·</span>
            </>
          )}
          <span>#{post.id}</span>
        </div>
        {user && user.id === post.author?.id && (
          <div className="detail-acts">
            <Link className="btn ghost sm" to={`/posts/${post.id}/edit`}>
              <EditIcon />
              Edit
            </Link>
            <button
              type="button"
              className="btn ghost sm danger"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              <TrashIcon />
              Delete
            </button>
          </div>
        )}
      </div>
      <article className="panel detail">
        <div className={`detail-image ${post.image_url ? "" : "no-image"}`}>
          <PostImage url={post.image_url} alt={post.title} />
        </div>
        <p className="detail-content">{post.content}</p>
      </article>
    </Page>
  );
}

function PostDetail() {
  return <PostLoader>{(post) => <Detail post={post} />}</PostLoader>;
}

export default PostDetail;
