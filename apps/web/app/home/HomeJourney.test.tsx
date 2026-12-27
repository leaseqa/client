import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { formatCompactCitationLabel } from "@/app/ai-review/view-model";
import HomeJourney from "./HomeJourney";

describe("HomeJourney", () => {
  test("keeps the lease guidance preview visible without community data", () => {
    const html = renderToStaticMarkup(<HomeJourney />);

    expect(html).toContain("Understand your lease");
    expect(html).toContain("Know what to check");
    expect(html).toContain('aria-label="Example lease guidance comparison"');
    expect(html).toContain('href="/ai-review"');
  });

  test("shows the example's source the way a real answer cites it", () => {
    const html = renderToStaticMarkup(<HomeJourney />);
    const label = formatCompactCitationLabel({
      sourceName: "ch03_security_deposits.pdf",
      sourceGroup: "chapters",
      sourceType: "handbook",
      chapterRef: "3",
      filePath: null,
      sourceUrl: null,
      snippet: "",
    });

    expect(html).toMatch(
      new RegExp(`<a href="https://www\\.masslegalhelp\\.org/[^"]*chapter-3[^"]*"[^>]*>${label}</a>`),
    );
  });

  test("uses informational framing instead of directing a renter's action", () => {
    const html = renderToStaticMarkup(<HomeJourney />);

    expect(html).toContain("Is the deposit in this clause over that limit?");
    expect(html).not.toMatch(/suggested action/i);
    expect(html).not.toMatch(/clear next step/i);
    expect(html).not.toMatch(/ask the landlord to/i);
    expect(html).not.toMatch(/you should/i);
  });

  test("lets the example explain a review, with no steps, kicker or captions", () => {
    const html = renderToStaticMarkup(<HomeJourney />);

    expect(html).not.toContain("How a review works");
    expect(html).not.toContain(">01<");
    expect(html).not.toContain("For Massachusetts renters");
    expect(html).not.toContain("What the cited guidance says");
    expect(html).not.toContain("Question to verify");
  });

  test("leaves the legal boundary to the single footer disclaimer", () => {
    const html = renderToStaticMarkup(<HomeJourney />);

    expect(html).not.toContain("Built for renters who want a clearer starting point.");
    expect(html).not.toMatch(/not legal advice/i);
    expect(html).not.toContain("Cited sources stay visible");
  });

  test("no longer carries a community snapshot", () => {
    const html = renderToStaticMarkup(<HomeJourney />);

    expect(html).not.toContain("Community snapshot");
    expect(html).not.toMatch(/community activity/i);
  });
});
