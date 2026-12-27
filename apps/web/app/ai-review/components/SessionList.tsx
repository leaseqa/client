import { RagSession } from "../types";
import { formatHistoryLabel } from "../view-model";
import RemoteDataState from "@/components/ui/RemoteDataState";
import styles from "../ai-review.module.css";

type SessionListProps = {
  sessions: RagSession[];
  activeSessionId: string | null;
  isGuest: boolean;
  error?: string | null;
  onSelect: (session: RagSession) => void;
  onRetry?: () => void;
};

/** Saved reviews. With none saved and nothing wrong there is no list to show. */
export default function SessionList({
  sessions,
  activeSessionId,
  isGuest,
  error,
  onSelect,
  onRetry,
}: SessionListProps) {
  if ( !error && sessions.length === 0 ) {
    return null;
  }

  const list = error ? (
    <RemoteDataState
      kind="error"
      title={error}
      action={onRetry ? { label: "Try again", onClick: onRetry } : undefined}
      compact
    />
  ) : (
    <div className={styles.historyList}>
      {sessions.map((item) => (
        <button
          key={item._id}
          type="button"
          onClick={() => onSelect(item)}
          className={styles.historyItem}
          aria-current={activeSessionId === item._id ? "true" : undefined}
        >
          <span>{formatHistoryLabel(item)}</span>
          <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
        </button>
      ))}
    </div>
  );

  // Losing the list is a consequence, not a description, so it stays.
  const guestNote = isGuest ? (
    <p className={styles.historyHint}>Temporary for this guest session</p>
  ) : null;

  return (
    <>
      <section className={styles.desktopHistory} aria-labelledby="review-history-title">
        <h2 id="review-history-title" className={styles.sectionLabel}>
          Review history
        </h2>
        {guestNote}
        {list}
      </section>

      <details className={styles.mobileHistory}>
        <summary>
          <span>Review history</span>
          {sessions.length > 0 ? <span>{sessions.length}</span> : null}
        </summary>
        <div className={styles.mobileHistoryBody}>
          {guestNote}
          {list}
        </div>
      </details>
    </>
  );
}
