export interface Post {
  id: number;
  title: string;
  content: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostInput {
  title: string;
  content: string;
  image: File | null;
}
