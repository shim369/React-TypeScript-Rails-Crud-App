import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";
import * as auth from "./api/auth";
import * as api from "./api/posts";
import App from "./App";
import type { Post } from "./types/post";

vi.mock("./api/posts", async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  fetchPosts: vi.fn(),
  fetchSuggestions: vi.fn(),
  fetchPost: vi.fn(),
  createPost: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));

vi.mock("./api/auth", () => ({ fetchCurrentUser: vi.fn(), logIn: vi.fn(), signUp: vi.fn(), logOut: vi.fn() }));

const user = { id: 1, name: "Alice", email_address: "alice@example.com" };

const post: Post = {
  id: 7,
  title: "Hello <b>world</b>",
  content: "First post",
  image_url: null,
  author: { id: 1, name: "Alice" },
  created_at: "2024-05-11T00:00:00Z",
  updated_at: "2024-05-11T00:00:00Z",
};

const pageOf = (posts: Post[], rest = {}) => ({ posts, page: 1, pages: 1, total: posts.length, ...rest });

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(auth.fetchCurrentUser).mockResolvedValue(user);
  vi.mocked(api.fetchPosts).mockResolvedValue(pageOf([post]));
  vi.mocked(api.fetchSuggestions).mockResolvedValue([]);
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

  vi.mocked(api.fetchPosts).mockResolvedValue(pageOf([]));
  fireEvent.click(button);
  expect(await screen.findByText("No posts yet")).toBeInTheDocument();
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(api.deletePost).toHaveBeenCalledWith(7);
});

test("validates the form before sending it", async () => {
  open("/posts/create");
  fireEvent.change(await screen.findByLabelText("Image"), {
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

test("asks visitors to log in, then returns to the page they wanted", async () => {
  vi.mocked(auth.fetchCurrentUser).mockResolvedValue(null);
  vi.mocked(auth.logIn).mockResolvedValue(user);
  open("/posts/create");

  fireEvent.change(await screen.findByLabelText("Email address"), { target: { value: user.email_address } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "a-long-password" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("heading", { name: "Create a post" })).toBeInTheDocument();
  expect(auth.logIn).toHaveBeenCalledWith({ email_address: user.email_address, password: "a-long-password" });
});

test("checks the password length on sign-up", async () => {
  vi.mocked(auth.fetchCurrentUser).mockResolvedValue(null);
  open("/signup");
  fireEvent.change(await screen.findByLabelText("Password"), { target: { value: "short" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign up" }));

  expect(screen.getByRole("alert")).toHaveTextContent(/Name is required.*Email address is required.*at least 12/);
  expect(auth.signUp).not.toHaveBeenCalled();
});

test.each([["a visitor", null], ["another user", { ...user, id: 2 }]])("hides edit and delete from %s", async (_, viewer) => {
  vi.mocked(auth.fetchCurrentUser).mockResolvedValue(viewer);
  open("/");
  await screen.findByText(/1 post ·/);
  expect(screen.queryByRole("button", { name: /^Delete:/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /^Edit:/ })).not.toBeInTheDocument();
});

test("does not open the edit form for someone else's post", async () => {
  vi.mocked(auth.fetchCurrentUser).mockResolvedValue({ ...user, id: 2 });
  open("/posts/7/edit");
  expect(await screen.findByText("You can only edit your own posts.")).toBeInTheDocument();
});

const lastSearch = () => vi.mocked(api.fetchPosts).mock.lastCall![0];

test("searches from the box and keeps the search when changing pages", async () => {
  vi.mocked(api.fetchPosts).mockResolvedValue(pageOf([post], { pages: 3, total: 20 }));
  open("/");
  fireEvent.change(await screen.findByRole("combobox"), { target: { value: " rails " } });
  fireEvent.submit(screen.getByRole("search"));
  expect(await screen.findByText(/20 results for “rails”/)).toBeInTheDocument();
  expect(lastSearch()).toEqual({ query: "rails", page: 1 });

  fireEvent.click(screen.getByRole("link", { name: "Page 3" }));
  await waitFor(() => expect(lastSearch()).toEqual({ query: "rails", page: 3 }));
});

test("suggests titles while typing and opens the chosen one", async () => {
  vi.mocked(api.fetchSuggestions).mockResolvedValue([
    { id: 3, title: "Rails guide" },
    { id: 7, title: "Learning Rails" },
  ]);
  open("/");
  const box = await screen.findByRole("combobox");
  for (const value of ["r", "ra", "rai"]) fireEvent.change(box, { target: { value } });

  const options = await screen.findAllByRole("option");
  expect(options[0]!.querySelector("mark")).toHaveTextContent("Rai");
  expect(api.fetchSuggestions).toHaveBeenCalledTimes(1);

  fireEvent.keyDown(box, { key: "ArrowDown" });
  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(box).toHaveAttribute("aria-activedescendant", options[1]!.id);
  fireEvent.submit(screen.getByRole("search"));
  await waitFor(() => expect(api.fetchPost).toHaveBeenCalledWith("7", expect.anything()));
});

test("waits for the IME before asking for suggestions", async () => {
  open("/");
  const box = await screen.findByRole("combobox");
  fireEvent.compositionStart(box);
  fireEvent.change(box, { target: { value: "にんしょう" } });
  await new Promise((resolve) => setTimeout(resolve, 250));
  expect(api.fetchSuggestions).not.toHaveBeenCalled();

  fireEvent.change(box, { target: { value: "認証" } });
  fireEvent.compositionEnd(box);
  await waitFor(() => expect(api.fetchSuggestions).toHaveBeenCalledWith("認証", expect.anything()));
});
