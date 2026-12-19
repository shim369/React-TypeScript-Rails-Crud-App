import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no canvas, layout or media queries.
vi.mock("../components/Lottie", () => ({ default: () => null }));
vi.stubGlobal("IntersectionObserver", class {
  observe() {}
  disconnect() {}
});
vi.stubGlobal("matchMedia", () => ({ matches: true }));
vi.stubGlobal("scrollTo", () => {});
Element.prototype.scrollIntoView = () => {};
URL.createObjectURL = () => "blob:preview";
URL.revokeObjectURL = () => {};

afterEach(() => cleanup());
