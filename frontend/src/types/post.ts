import type { Author } from "./user";

export interface Post {
  id: number;
  title: string;
  content: string;
  image_url: string | null;
  /** null for posts written before accounts existed. */
  author: Author | null;
  created_at: string;
  updated_at: string;
}

export interface PostInput {
  title: string;
  content: string;
  image: File | null;
}
