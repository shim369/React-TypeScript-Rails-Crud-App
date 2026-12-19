import type { Post, PostInput } from "../types/post";
import { client } from "./client";

function toFormData({ title, content, image }: PostInput) {
  const data = new FormData();
  data.append("title", title);
  data.append("content", content);
  if (image) data.append("image", image);
  return data;
}

export async function fetchPosts(signal?: AbortSignal) {
  return (await client.get<Post[]>("/posts", { signal })).data;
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
