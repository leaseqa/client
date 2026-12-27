/** @vitest-environment jsdom */

import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import AIReviewPage from "./page";
import type { RagSession } from "./types";

const history = vi.hoisted(() => ({
  current: { sessions: [] as unknown[], isLoading: true },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("react-redux", () => ({
  useSelector: (select: (state: unknown) => unknown) =>
    select({ session: { status: "authenticated", user: { id: "u1" } } }),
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
