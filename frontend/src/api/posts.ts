import axios from "axios";
import type { Post, PostInput } from "../types/post";

const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  timeout: 15_000,
});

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

export function isNotFound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

/** Messages to show to the user for a failed request. */
export function errorMessages(error: unknown): string[] {
  if (axios.isAxiosError(error)) {
    const errors: unknown = error.response?.data?.errors;
    if (Array.isArray(errors) && errors.length > 0) return errors.map(String);
    if (!error.response) return ["Could not reach the API. Is the Rails server running?"];
  }
  return ["Something went wrong. Please try again."];
}
