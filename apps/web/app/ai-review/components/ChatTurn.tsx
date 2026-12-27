import { ReactNode } from "react";

import { ChatMessage } from "../types";
import { formatRoleLabel } from "../view-model";

type ChatTurnProps = {
  role: ChatMessage["role"];
  /** True while the turn is still arriving. */
  busy?: boolean;
  children: ReactNode;
};

/**
 * One turn in the review log. A question is set bold under its own rule and
 * the answer follows it, so who is speaking is only spelled out for a screen
 * reader.
 */
export default function ChatTurn({ role, busy = false, children }: ChatTurnProps) {
  return (
    <article
      className={`review-chat-message review-chat-message-${role}`}
      aria-busy={busy || undefined}
    >
      <span className="visually-hidden">{formatRoleLabel(role)}</span>
      {children}
    </article>
  );
}
