import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import ActivityTimeline from "./ActivityTimeline";

const noop = () => {
};

describe("ActivityTimeline", () => {
  test("renders recent activity entries in the v2 card style", () => {
    const html = renderToStaticMarkup(
      <ActivityTimeline
        loading={false}
        error=""
        items={[
          {
            _id: "activity-1",
            type: "ai_review_created",
            title: "Created an AI review",
            summary: "Security deposit clause",
            href: "/ai-review?session=abc",
            createdAt: "2026-03-12T15:00:00.000Z",
          },
        ]}
        onRetry={noop}
      />,
    );

    expect(html).toContain("Recent activity");
    expect(html).toContain("Created an AI review");
    expect(html).toContain("Security deposit clause");
    expect(html).toContain("account-activity-list");
  });

  test("says an empty history is empty, without instructions", () => {
    const html = renderToStaticMarkup(
      <ActivityTimeline loading={false} error="" items={[]} onRetry={noop}/>,
    );

    expect(html).toContain("No activity yet");
    expect(html).not.toMatch(/start a lease review/i);
  });

  test("renders an inline retry state for feed errors", () => {
    const html = renderToStaticMarkup(
      <ActivityTimeline loading={false} error="Activity unavailable" items={[]} onRetry={noop}/>,
    );

    expect(html).toContain("Activity unavailable");
    expect(html).toContain("Retry activity");
  });
});
