import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";
import * as api from "./api/posts";
import App from "./App";
import type { Post } from "./types/post";

vi.mock("./api/posts", async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  fetchPosts: vi.fn(),
  fetchPost: vi.fn(),
  createPost: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));

const post: Post = {
  id: 7,
  title: "Hello <b>world</b>",
  content: "First post",
  image_url: null,
  created_at: "2024-05-11T00:00:00Z",
  updated_at: "2024-05-11T00:00:00Z",
};

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.fetchPosts).mockResolvedValue([post]);
  vi.mocked(api.fetchPost).mockResolvedValue(post);
});

test("lists the posts and shows HTML in a title as text", async () => {
  open("/");
  expect(await screen.findByRole("link", { name: "Hello <b>world</b>" })).toHaveAttribute("href", "/posts/7");
  expect(screen.getByText(/1 post ·/)).toBeInTheDocument();
});

test("offers a retry when the API is down", async () => {
  vi.mocked(api.fetchPosts).mockRejectedValueOnce(new Error("down"));
  open("/");
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText(/1 post ·/)).toBeInTheDocument();
});

test("deletes a post only after confirmation", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  open("/");
  const button = await screen.findByRole("button", { name: /^Delete:/ });

  fireEvent.click(button);
  expect(api.deletePost).not.toHaveBeenCalled();

  fireEvent.click(button);
  expect(await screen.findByText("No posts yet")).toBeInTheDocument();
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(api.deletePost).toHaveBeenCalledWith(7);
});

test("validates the form before sending it", () => {
  open("/posts/create");
  fireEvent.change(screen.getByLabelText("Image"), {
    target: { files: [new File(["<svg/>"], "x.svg", { type: "image/svg+xml" })] },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save Post" }));

  expect(screen.getByRole("alert")).toHaveTextContent(/Title is required.*Content is required.*PNG, JPEG, WebP or GIF/);
  expect(api.createPost).not.toHaveBeenCalled();
});

test("sends the new image when a post is edited", async () => {
  vi.mocked(api.updatePost).mockResolvedValue(post);
  const image = new File(["png"], "new.png", { type: "image/png" });
  open("/posts/7/edit");

  fireEvent.change(await screen.findByLabelText("Title"), { target: { value: "Changed" } });
  fireEvent.change(screen.getByLabelText("Image"), { target: { files: [image] } });
  fireEvent.click(screen.getByRole("button", { name: "Update Post" }));

  await waitFor(() => expect(api.updatePost).toHaveBeenCalledWith(7, { title: "Changed", content: "First post", image }));
  expect(await screen.findByText("Post updated")).toBeInTheDocument();
});
