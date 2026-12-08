// Runs before every test file: React Testing Library cleans up after each test,
// and localStorage starts empty so tests don't see each other's progress.
import { afterEach, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());
