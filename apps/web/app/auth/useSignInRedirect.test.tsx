/** @vitest-environment jsdom */

import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import { useSignInRedirect } from "./useSignInRedirect";

const replace = vi.fn();
let status = "unauthenticated";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("react-redux", () => ({
  useSelector: (select: (state: unknown) => unknown) => select({ session: { status } }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const open = (nextStatus: string) => {
  status = nextStatus;
  return renderHook(() => useSignInRedirect(status === "authenticated", "/auth/login?next=%2Fqa"));
};

describe("useSignInRedirect", () => {
  test("someone who arrives without access goes to sign in", () => {
    open("unauthenticated");
    expect(replace).toHaveBeenCalledWith("/auth/login?next=%2Fqa");
  });

  test("waits for the session before it decides", () => {
    const { rerender } = open("loading");
    expect(replace).not.toHaveBeenCalled();

    status = "unauthenticated";
    rerender();
    expect(replace).toHaveBeenCalledOnce();
  });

  test("signing out is left to its own destination, until the page is opened again", () => {
    const { rerender, unmount } = open("authenticated");
    status = "unauthenticated";
    rerender();
    expect(replace).not.toHaveBeenCalled();

    unmount();
    open("unauthenticated");
    expect(replace).toHaveBeenCalledWith("/auth/login?next=%2Fqa");
  });
});
