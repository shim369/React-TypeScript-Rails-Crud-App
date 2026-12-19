import { useNavigate } from "react-router";
import { createPost } from "../api/posts";
import Page from "../components/Page";
import PostForm from "../components/PostForm";
import { useToast } from "../components/Toast";
import type { PostInput } from "../types/post";

function PostCreate() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (input: PostInput) => {
    const post = await createPost(input);
    toast("Post created");
    void navigate(`/posts/${post.id}`);
  };

  return (
    <Page title="Create a post" kicker="New post">
      <PostForm submitLabel="Save Post" cancelTo="/" onSubmit={handleSubmit} />
    </Page>
  );
}

export default PostCreate;
