import axios from "axios";

export const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  timeout: 15_000,
  withCredentials: true, // the HttpOnly login cookie
});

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
