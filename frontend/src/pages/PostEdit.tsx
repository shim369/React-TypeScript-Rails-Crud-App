import { useNavigate } from "react-router";
import { updatePost } from "../api/posts";
import { useAuth } from "../components/Auth";
import Page from "../components/Page";
import PostForm from "../components/PostForm";
import PostLoader from "../components/PostLoader";
import { useToast } from "../components/Toast";
import type { Post, PostInput } from "../types/post";

function Edit({ post }: { post: Post }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const detailPath = `/posts/${post.id}`;

  const handleSubmit = async (input: PostInput) => {
    await updatePost(post.id, input);
    toast("Post updated");
    void navigate(detailPath);
  };

  if (user?.id !== post.author?.id) {
    return (
      <Page title="This is not your post" backTo={detailPath} backLabel="Back to post">
        <p className="lead">You can only edit your own posts.</p>
      </Page>
    );
  }

  return (
    <Page title="Edit post" kicker={`Post #${post.id}`} backTo={detailPath} backLabel="Back to post">
      <PostForm post={post} submitLabel="Update Post" cancelTo={detailPath} onSubmit={handleSubmit} />
    </Page>
  );
}

function PostEdit() {
  return <PostLoader>{(post) => <Edit post={post} />}</PostLoader>;
}

export default PostEdit;
