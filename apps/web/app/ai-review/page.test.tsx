/** @vitest-environment jsdom */

import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import AIReviewPage from "./page";
import type { RagSession } from "./types";

const history = vi.hoisted(() => ({
  current: { sessions: [] as unknown[], isLoading: true },
}));

const replace = vi.fn();
const signedIn = { status: "authenticated", user: { id: "u1" } as object | null };
let session = signedIn;

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("react-redux", () => ({
  useSelector: (select: (state: unknown) => unknown) => select({ session }),
}));
vi.mock("./hooks/useRagSessions", () => ({
  useRagSessions: () => ({
    ...history.current,
    error: null,
    refetch: vi.fn(),
    createSession: vi.fn(),
    isCreating: false,
  }),
}));
vi.mock("./hooks/useRagSession", () => ({ useRagSession: () => ({ session: null }) }));
vi.mock("./hooks/useRagConversation", () => ({
  useRagConversation: () => ({ sendAsync: vi.fn(), isSending: false }),
}));

const review: RagSession = {
  _id: "s1",
  status: "ready",
  error: null,
  sourceKind: "text",
  sourceName: "pasted-text",
  sourceMimeType: null,
  sourceTextPreview: "Tenant shall pay two months' rent.",
  sourceCharCount: 34,
  messages: [],
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
};

const form = () => screen.queryByRole("tab", { name: "Upload file" });
const workspace = () => document.querySelector("[data-single]")?.getAttribute("data-single");

beforeEach(() => {
  vi.useFakeTimers();
  history.current = { sessions: [], isLoading: true };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
  session = signedIn;
});

describe("access", () => {
  test("a signed-out visitor goes to sign in, and back here", () => {
    session = { status: "unauthenticated", user: null };
    render(<AIReviewPage/>);

    expect(replace).toHaveBeenCalledWith("/auth/login?next=%2Fai-review");
  });

  test("signing out on the page is left to the sign-out's own destination", () => {
    history.current = { sessions: [review], isLoading: false };
    const { rerender } = render(<AIReviewPage/>);
    session = { status: "unauthenticated", user: null };
    rerender(<AIReviewPage/>);

    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Redirecting…");
  });
});

describe("the workspace while the history loads", () => {
  test("waits a moment, so the page is drawn once in its final shape", () => {
    const { rerender } = render(<AIReviewPage/>);
    expect(form()).toBeNull();

    history.current = { sessions: [review], isLoading: false };
    rerender(<AIReviewPage/>);
    expect(form()).toBeTruthy();
    expect(workspace()).toBe("false");
  });

  test("does not keep anyone from the form when the server is slow", () => {
    render(<AIReviewPage/>);
    expect(form()).toBeNull();

    act(() => vi.advanceTimersByTime(1500));
    expect(form()).toBeTruthy();
    expect(workspace()).toBe("true");
  });
});
