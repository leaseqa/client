import { Form } from "react-bootstrap";

import AceternityStatefulButton from "@/components/ui/AceternityStatefulButton";
import { ChatMessage, RagSession } from "../types";
import {
  AUTO_ANALYZE_QUESTION,
  DisplayedSource,
  FILE_SUGGESTED_PROMPTS,
  FIRST_ANSWER_FAILED,
  formatSourceName,
  PASTED_TEXT_SOURCE,
  PendingAnswerView,
  TEXT_RETRY_PROMPT_LABEL,
} from "../view-model";
import AnswerSections from "./AnswerSections";
import ChatTurn from "./ChatTurn";
import StreamingAnswer from "./StreamingAnswer";
import styles from "../ai-review.module.css";

type ConversationProps = {
  source: DisplayedSource;
  activeSession: RagSession | null;
  activeMessages: ChatMessage[];
  pendingAnswer: PendingAnswerView | null;
  /** False until the source has been read, and while a new review starts. */
  canAsk: boolean;
  question: string;
  sendingMessage: boolean;
  onQuestionChange: (value: string) => void;
  onSubmitQuestion: (event: React.FormEvent<HTMLFormElement>) => void;
  onPrompt: (question: string) => void;
};

export default function Conversation({
  source,
  activeSession,
  activeMessages,
  pendingAnswer,
  canAsk,
  question,
  sendingMessage,
  onQuestionChange,
  onSubmitQuestion,
  onPrompt,
}: ConversationProps) {
  const isPasted = source.sourceName === PASTED_TEXT_SOURCE;
  const hasTurns = activeMessages.length > 0 || Boolean(pendingAnswer);

  return (
    <section className={styles.conversation} aria-labelledby="review-source-title">
      <div className={styles.currentSource}>
        {/* A file needs its name. A pasted clause is quoted right here, so its
            name is only for the outline. */}
        <h2 id="review-source-title" className={isPasted ? "visually-hidden" : undefined}>
          {formatSourceName(source.sourceName)}
        </h2>
        {source.sourcePreview ? (
          <p className="review-summary-text">{source.sourcePreview}</p>
        ) : null}
        {activeSession?.error && !pendingAnswer ? (
          <p className={styles.sourceError} role="alert">{activeSession.error}</p>
        ) : null}
      </div>

      {hasTurns ? (
        <div className={styles.chatArea}>
          <div className="review-chat-log">
            {activeMessages.map((message, index) => {
              const messageKey = `${message.createdAt}-${index}`;
              return (
                <ChatTurn key={messageKey} role={message.role}>
                  <AnswerSections message={message} messageKey={messageKey}/>
                </ChatTurn>
              );
            })}
            {pendingAnswer ? <StreamingAnswer answer={pendingAnswer}/> : null}
          </div>
        </div>
      ) : canAsk ? (
        <div className={styles.chatArea}>
          {isPasted ? (
            <>
              <p className={styles.noAnswer}>{FIRST_ANSWER_FAILED}</p>
              <button
                type="button"
                className="btn-warm-outline"
                onClick={() => onPrompt(AUTO_ANALYZE_QUESTION)}
              >
                {TEXT_RETRY_PROMPT_LABEL}
              </button>
            </>
          ) : (
            <div className="review-prompt-grid">
              {FILE_SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="review-prompt-chip"
                  onClick={() => onPrompt(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {canAsk ? (
        <Form onSubmit={onSubmitQuestion} className={styles.composer}>
          <Form.Label className="visually-hidden" htmlFor="review-question">
            Question about this lease
          </Form.Label>
          <Form.Control
            id="review-question"
            as="textarea"
            rows={2}
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            placeholder="Ask a question"
            className="review-textarea"
          />
          <AceternityStatefulButton
            type="submit"
            status={sendingMessage ? "loading" : "idle"}
            className="btn-warm-primary"
            disabled={!question.trim()}
          >
            {sendingMessage ? "Sending" : "Ask"}
          </AceternityStatefulButton>
        </Form>
      ) : null}
    </section>
  );
}
