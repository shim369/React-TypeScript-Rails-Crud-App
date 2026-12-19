import type { User } from "../types/user";
import { client } from "./client";

export interface Credentials {
  email_address: string;
  password: string;
}

export async function fetchCurrentUser(signal?: AbortSignal) {
  return (await client.get<{ user: User | null }>("/session", { signal })).data.user;
}

export async function logIn(credentials: Credentials) {
  return (await client.post<{ user: User }>("/session", credentials)).data.user;
}

export async function signUp(details: Credentials & { name: string }) {
  return (await client.post<{ user: User }>("/registration", details)).data.user;
}

export async function logOut() {
  await client.delete("/session");
}
