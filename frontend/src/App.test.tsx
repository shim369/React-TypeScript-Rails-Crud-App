import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import App from "./App";

test("renders the brand", () => {
  render(
    <MemoryRouter initialEntries={["/posts/create"]}>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText(/React Rails Crud App/i)).toBeInTheDocument();
});
