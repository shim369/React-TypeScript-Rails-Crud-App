import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { errorMessages, isNotFound } from "../api/client";
import { fetchPost } from "../api/posts";
import type { Post } from "../types/post";
import Page from "./Page";

type State = { status: "loading" } | { status: "ready"; post: Post } | { status: "error"; title: string; message: string };

function Loader({ id, children }: { id: string; children: (post: Post) => ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchPost(id, controller.signal)
      .then((post) => setState({ status: "ready", post }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState(
          isNotFound(error)
            ? { status: "error", title: "Post not found", message: "It may have been deleted." }
            : { status: "error", title: "Could not load the post", message: errorMessages(error)[0]! }
        );
      });
    return () => controller.abort();
  }, [id]);

  if (state.status === "ready") return children(state.post);
  if (state.status === "error") {
    return (
      <Page title={state.title}>
        <p className="lead" role="alert">
          {state.message}
        </p>
      </Page>
    );
  }
  return (
    <Page title="Loading…">
      <div className="skeleton" aria-busy="true" />
    </Page>
  );
}

/** Loads the post named by the `:id` in the URL, then renders its children. */
function PostLoader({ children }: { children: (post: Post) => ReactNode }) {
  const { id = "" } = useParams();
  // The key starts again from the loading state when the URL changes.
  return (
    <Loader key={id} id={id}>
      {children}
    </Loader>
  );
}

export default PostLoader;
