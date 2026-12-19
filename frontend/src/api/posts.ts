import type { Post, PostInput, PostPage, Suggestion } from "../types/post";
import { client } from "./client";

function toFormData({ title, content, image }: PostInput) {
  const data = new FormData();
  data.append("title", title);
  data.append("content", content);
  if (image) data.append("image", image);
  return data;
}

export async function fetchPosts({ query, page }: { query: string; page: number }, signal?: AbortSignal) {
  return (await client.get<PostPage>("/posts", { params: { q: query || undefined, page }, signal })).data;
}

export async function fetchSuggestions(query: string, signal?: AbortSignal) {
  return (await client.get<Suggestion[]>("/posts/suggestions", { params: { q: query }, signal })).data;
}

export async function fetchPost(id: string, signal?: AbortSignal) {
  return (await client.get<Post>(`/posts/${encodeURIComponent(id)}`, { signal })).data;
}

export async function createPost(input: PostInput) {
  return (await client.post<Post>("/posts", toFormData(input))).data;
}

export async function updatePost(id: number, input: PostInput) {
  return (await client.patch<Post>(`/posts/${id}`, toFormData(input))).data;
}

export async function deletePost(id: number) {
  await client.delete(`/posts/${id}`);
}
