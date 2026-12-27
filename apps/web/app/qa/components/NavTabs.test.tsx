/** @vitest-environment jsdom */

import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import NavTabs from "./NavTabs";

let role: string | undefined;

vi.mock("next/navigation", () => ({ usePathname: () => "/qa" }));
vi.mock("react-redux", () => ({
  useSelector: (select: (state: unknown) => unknown) =>
    select({ session: { user: role ? { role } : null } }),
}));

afterEach(cleanup);

const tabs = () => screen.getAllByRole("link").map((link) => link.textContent);

describe("NavTabs", () => {
  test.each([undefined, "tenant", "lawyer"])("offers %s only the tabs that open for them", (who) => {
    role = who;
    render(<NavTabs/>);
    expect(tabs()).toEqual(["Q&A", "Resources"]);
  });

  test("adds the admin tabs for an admin", () => {
    role = "admin";
    render(<NavTabs/>);
    expect(tabs()).toEqual(["Q&A", "Resources", "Stats", "Manage"]);
  });
});
