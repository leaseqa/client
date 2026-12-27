import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";

import Conversation from "./Conversation";
import type { ChatMessage, RagSession } from "../types";
import type { PendingAnswerView } from "../view-model";

vi.mock("@/components/ui/AceternityStatefulButton", () => ({
  default: ({ children }: { children: React.ReactNode }) => <button type="submit">{children}</button>,
}));

const messages: ChatMessage[] = [
  { role: "user", content: "Can they keep it?", citations: [], createdAt: "2026-10-01T00:00:00.000Z" },
  { role: "assistant", content: "Generally not.", citations: [], createdAt: "2026-10-01T00:01:00.000Z" },
];

const session: RagSession = {
  _id: "s1",
  status: "ready",
  error: null,
  sourceKind: "text",
  sourceName: "pasted-text",
  sourceMimeType: null,
  sourceTextPreview: "Tenant shall pay two months' rent.",
  sourceCharCount: 34,
  messages,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:01:00.000Z",
};

const writing: PendingAnswerView = {
  stageLabel: "Writing the answer",
  summary: "",
  bullets: [],
  caret: "label",
};

type Overrides = Partial<React.ComponentProps<typeof Conversation>> & {
  session?: Partial<RagSession>;
};

function renderConversation({ session: sessionOverrides, ...overrides }: Overrides = {}) {
  const active = { ...session, ...sessionOverrides };
  return renderToStaticMarkup(
    <Conversation
      source={{ sourceName: active.sourceName, sourcePreview: active.sourceTextPreview }}
      activeSession={active}
      activeMessages={active.messages}
      pendingAnswer={null}
      canAsk={active.status === "ready"}
      question=""
      sendingMessage={false}
      onQuestionChange={() => {}}
      onSubmitQuestion={() => {}}
      onPrompt={() => {}}
      {...overrides}
    />,
  );
}

/** The streaming answer is the last turn in the log. */
function streamingTurn(html: string) {
  const start = html.lastIndexOf("<article");
  return html.slice(start, html.indexOf("</article>", start) + "</article>".length);
}

describe("the source", () => {
  test("is its own heading when pasted: the name is only for the outline", () => {
    const html = renderConversation();
    expect(html).toContain('<h2 id="review-source-title" class="visually-hidden">Pasted clause</h2>');
    expect(html).toContain("Tenant shall pay two months&#x27; rent.");
  });

  test("shows a file's name, which nothing else on the page says", () => {
    const html = renderConversation({ session: { sourceKind: "upload", sourceName: "lease-2026.pdf" } });
    expect(html).toContain('<h2 id="review-source-title">lease-2026.pdf</h2>');
  });

  test("carries no status label when it is ready", () => {
    const html = renderConversation();
    expect(html).not.toContain("Ready");
    expect(html).not.toMatch(/\bbadge\b|bg-success/);
  });

  test("says why it could not be read, and offers no question box under it", () => {
    const html = renderConversation({
      session: { status: "failed", error: "The file could not be read.", messages: [] },
    });
    expect(html).toMatch(/role="alert">The file could not be read\.</);
    expect(html).not.toContain("<textarea");
    expect(html).not.toMatch(/ask your first question|wait for indexing/i);
  });
});

describe("the turns", () => {
  test("name the renter and the answer for a screen reader only", () => {
    const html = renderConversation();
    expect(html).toContain('<span class="visually-hidden">You</span>');
    expect(html).toContain('<span class="visually-hidden">Answer</span>');
    expect(html).not.toContain(">user<");
    expect(html).not.toContain(">assistant<");
  });

  test("an answer with no text yet shows its stage with the caret after it", () => {
    const turn = streamingTurn(renderConversation({ pendingAnswer: writing }));

    expect(turn).toContain('aria-busy="true"');
    expect(turn).toMatch(
      /class="review-chat-body review-chat-body-pending">Writing the answer<span class="review-chat-caret" aria-hidden="true"><\/span><\/div>/,
    );
  });

  test("a streaming answer uses the finished layout, without citations, caret on the newest text", () => {
    const turn = streamingTurn(renderConversation({
      pendingAnswer: {
        stageLabel: "Writing the answer",
        summary: "The deposit is too high.",
        bullets: ["Two months is over the cap.", "The fee"],
        caret: 1,
      },
    }));

    expect(turn).toContain('aria-busy="true"');
    expect(turn).toContain('<p class="review-chat-summary">The deposit is too high.</p>');
    expect(turn).toContain(
      '<li class="review-chat-bullet-item"><span>Two months is over the cap.</span></li>',
    );
    expect(turn).toContain(
      '<li class="review-chat-bullet-item"><span>The fee</span><span class="review-chat-caret" aria-hidden="true"></span></li>',
    );
    expect(turn).not.toContain("review-chat-inline-citation");
    expect(turn).not.toContain("Writing the answer");
  });

  test("no answer is marked busy once nothing is streaming", () => {
    expect(renderConversation()).not.toContain("aria-busy");
  });
});

describe("a first answer in progress", () => {
  test("is said once, by the answer itself", () => {
    const html = renderConversation({
      activeSession: null,
      activeMessages: [],
      canAsk: false,
      pendingAnswer: { ...writing, stageLabel: "Reading the clause" },
    });

    expect(html.match(/Reading the clause/g)).toHaveLength(1);
    expect(html).not.toMatch(/indexing|first answer|analyzing/i);
    expect(html).not.toContain("<textarea");
  });
});

describe("a review whose first answer failed", () => {
  test("says so for a clause and offers the retry", () => {
    const html = renderConversation({ session: { messages: [] } });
    expect(html).toContain("The first answer failed.");
    expect(html).toContain(">Analyze this clause</button>");
  });

  test("offers a file's questions without describing them", () => {
    const html = renderConversation({
      session: { sourceKind: "upload", sourceName: "lease-2026.pdf", messages: [] },
    });
    expect(html).toContain("Which clauses should I read most carefully?");
    expect(html).not.toMatch(/pick a suggested question/i);
  });
});
