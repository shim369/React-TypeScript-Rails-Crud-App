/** What everyone can see about the author of a post. */
export interface Author {
  id: number;
  name: string;
}

/** The logged-in user. */
export interface User extends Author {
  email_address: string;
}
