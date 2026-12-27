/** @vitest-environment jsdom */

import React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import ResourcesPage from "./page";

let query = "";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(query) }));

afterEach(() => {
  cleanup();
  query = "";
});

describe("ResourcesPage", () => {
  // Templates used to be three titles with a description each and nothing to open.
  test("every guide and template opens something and says who publishes it", () => {
    render(<ResourcesPage/>);

    for ( const name of ["Guides", "Templates"] ) {
      const rows = within(screen.getByRole("region", { name })).getAllByRole("listitem");
      expect(rows.length).toBeGreaterThan(0);
      for ( const row of rows ) {
        const link = within(row).getByRole("link");
        const { protocol, hostname } = new URL(link.getAttribute("href") || "");
        expect(protocol).toBe("https:");
        expect(link.textContent).toContain(hostname.replace(/^www\./, ""));
      }
    }
  });

  test("leads from a review topic to the questions about it", () => {
    query = "topic=security_deposit";
    render(<ResourcesPage/>);
    expect(
      screen.getByRole("link", { name: "Questions about Security Deposit" }).getAttribute("href"),
    ).toBe("/qa?scenario=security_deposit");
  });
});
