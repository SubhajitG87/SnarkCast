import "@testing-library/jest-dom/vitest";

// Mock Next.js "server-only" module which doesn't exist outside Next.js
vi.mock("server-only", () => ({}));
