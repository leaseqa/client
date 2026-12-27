import React from "react";
import Link from "next/link";

import styles from "./home.module.css";

const DEPOSIT_CHAPTER =
  "https://www.masslegalhelp.org/housing-apartments-shelter/security-deposits/chapter-3-security-deposits-and-last-months-rent";

export default function HomeJourney() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="home-title">
        <h1 id="home-title" className={styles.title}>
          Understand your lease.
          <br />
          <em>Know what to check.</em>
        </h1>

        <div className={styles.heroBody}>
          <div className={styles.heroCopy}>
            <p className={styles.subtitle}>
              Paste a clause or upload your lease, and see what Massachusetts
              tenant guidance says about it.
            </p>
            <div className={styles.actions}>
              <Link href="/ai-review" className={styles.primaryAction}>
                Review my lease <span aria-hidden="true">→</span>
              </Link>
              <Link href="/qa" className={styles.secondaryAction}>
                Browse renter questions
              </Link>
            </div>
          </div>

          {/* The example is the explanation of how a review works: a clause,
              the guidance with its citation, the question it leaves. The
              margin says which is which: the lease's own section number, the
              guidance rule, a question mark. */}
          <article
            className={styles.preview}
            aria-label="Example lease guidance comparison"
          >
            <header className={styles.previewHeader}>Example</header>
            <div className={styles.clause}>
              <span className={styles.clauseNumber}>§&nbsp;4</span>
              <p>
                Tenant shall pay a security deposit equal to{" "}
                <mark>two months’ rent</mark> before move-in.
              </p>
            </div>
            <div className={styles.guidance}>
              <p>
                A landlord generally may collect no more than one month’s rent
                as a security deposit.{" "}
                <a
                  href={DEPOSIT_CHAPTER}
                  target="_blank"
                  rel="noreferrer"
                  className="review-chat-inline-citation"
                >
                  Chap. 3 Security Deposit
                </a>
              </p>
            </div>
            <div className={styles.verifyQuestion}>
              <span className={styles.questionMark} aria-hidden="true">
                ?
              </span>
              <p>Is the deposit in this clause over that limit?</p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
