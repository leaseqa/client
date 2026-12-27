type PageLoadingStateProps = {
  /** Announced, not shown: the spinner already says the page is loading. */
  message: string;
};

export default function PageLoadingState({ message }: PageLoadingStateProps) {
  return (
    <section className="page-loading-state" aria-live="polite">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{message}</span>
      </div>
    </section>
  );
}
