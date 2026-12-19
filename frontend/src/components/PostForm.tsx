import type { ChangeEvent, SubmitEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { errorMessages } from "../api/client";
import type { Post, PostInput } from "../types/post";

// Keep in step with backend/app/models/post.rb, which makes the final decision.
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

interface PostFormProps {
  post?: Post;
  submitLabel: string;
  cancelTo: string;
  onSubmit: (input: PostInput) => Promise<void>;
}

function validate({ title, content, image }: PostInput) {
  const errors: string[] = [];
  if (!title.trim()) errors.push("Title is required.");
  if (!content.trim()) errors.push("Content is required.");
  if (image && !IMAGE_TYPES.includes(image.type)) errors.push("The image must be a PNG, JPEG, WebP or GIF file.");
  if (image && image.size > MAX_IMAGE_SIZE) errors.push("The image must be 5 MB or smaller.");
  return errors;
}

function PostForm({ post, submitLabel, cancelTo, onSubmit }: PostFormProps) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Free the previous preview when it is replaced or the form is closed.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImage(file);
    setPreview(file && IMAGE_TYPES.includes(file.type) ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = { title, content, image };
    const problems = validate(input);
    setErrors(problems);
    if (problems.length > 0) return;

    setSaving(true);
    try {
      await onSubmit(input);
    } catch (error) {
      setErrors(errorMessages(error));
      setSaving(false);
    }
  };

  const shownImage = preview ?? post?.image_url;

  return (
    <form className="panel form" onSubmit={(event) => void handleSubmit(event)} noValidate>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={255}
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          name="content"
          rows={8}
          maxLength={10000}
          required
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="image">Image</label>
        <input
          id="image"
          name="image"
          type="file"
          accept={IMAGE_TYPES.join(",")}
          aria-describedby="image-hint"
          onChange={handleImage}
        />
        <small id="image-hint">Optional. PNG, JPEG, WebP or GIF, up to 5 MB.</small>
        {shownImage && <img className="preview" src={shownImage} alt="Selected image preview" />}
      </div>
      {errors.length > 0 && (
        <ul className="errors" role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <div className="form-acts">
        <button type="submit" className="btn grad" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        <Link className="btn ghost" to={cancelTo}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default PostForm;
