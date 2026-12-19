import { useNavigate } from "react-router";
import { updatePost } from "../api/posts";
import Page from "../components/Page";
import PostForm from "../components/PostForm";
import PostLoader from "../components/PostLoader";
import { useToast } from "../components/Toast";
import type { Post, PostInput } from "../types/post";

function Edit({ post }: { post: Post }) {
  const navigate = useNavigate();
  const toast = useToast();
  const detailPath = `/posts/${post.id}`;

  const handleSubmit = async (input: PostInput) => {
    await updatePost(post.id, input);
    toast("Post updated");
    void navigate(detailPath);
  };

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
