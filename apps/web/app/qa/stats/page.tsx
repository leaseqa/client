"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Stat } from "../types";
import * as client from "../client";
import { isApiError } from "@/app/lib/api/client";

import PageLoadingState from "@/components/ui/PageLoadingState";
import RemoteDataState from "@/components/ui/RemoteDataState";
import StatBox from "@/components/ui/StatBox";
import ProgressItem from "@/components/ui/ProgressItem";

type AccessState = "ok" | "signed-out" | "forbidden" | "error";

export default function StatsPage() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [breakdown, setBreakdown] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [access, setAccess] = useState<AccessState>("ok");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await client.fetchStats();
      if ( response.data ) {
        setStats([
          { label: "Total posts", value: response.data.totalPosts || 0 },
          { label: "Open questions", value: response.data.unreadPosts || 0 },
          { label: "Attorney replies", value: response.data.lawyerResponses || 0 },
          { label: "Tenant replies", value: response.data.tenantResponses || 0 },
          { label: "Registered users", value: response.data.enrolledUsers || 0 },
          { label: "Unanswered", value: response.data.unansweredPosts || 0 },
        ]);
        setBreakdown(response.data.breakdown || []);
      }
      setAccess("ok");
    } catch ( error ) {
      // 401 and 403 are expected answers for guests and members, not
      // failures; only the unexpected case belongs in the console.
      if ( isApiError(error) && error.status === 401 ) {
        setAccess("signed-out");
      } else if ( isApiError(error) && error.status === 403 ) {
        setAccess("forbidden");
      } else {
        console.error("Failed to load stats:", error);
        setAccess("error");
      }
    } finally {
      setLoading(false);
    }
  };

  if ( loading ) {
    return <PageLoadingState message="Loading stats..."/>;
  }

  if ( access !== "ok" ) {
    // Being signed out or lacking the admin role is a permission state, not a
    // failure — only the third case is an error, and they should not look alike.
    const { kind, title } = {
      "signed-out": {
        kind: "permission" as const,
        title: "Sign in to see stats",
      },
      forbidden: {
        kind: "permission" as const,
        title: "Admins only",
      },
      error: {
        kind: "error" as const,
        title: "Couldn’t load stats",
      },
    }[access];

    return (
      <div className="qa-page qa-stats-page">
        <section className="page-header-section">
          <h1 className="qa-page-title">Community stats</h1>
        </section>
        <div className="qa-empty-flat">
          <RemoteDataState
            kind={kind}
            title={title}
            action={access === "error" ? { label: "Retry", onClick: () => void loadStats() } : undefined}
          />
          {access === "signed-out" && (
            <Link
              className="btn-warm-outline qa-empty-action"
              href={`/auth/login?next=${encodeURIComponent("/qa/stats")}`}
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    );
  }

  const maxBreakdown = Math.max(...breakdown.map((b) => b.value), 1);

  return (
    <div className="qa-page qa-stats-page">
      <section className="page-header-section">
        <h1 className="qa-page-title">Community stats</h1>
      </section>

      {/* The figures come first and full width, so nothing has to call them an
          overview. */}
      <div className="qa-stats-figures">
        {stats.map((item) => (
          <StatBox key={item.label} label={item.label} value={item.value}/>
        ))}
      </div>

      <section>
        <h2 className="resources-section-title">By topic</h2>
        <div className="qa-stats-topics">
          {breakdown.map((item) => (
            <ProgressItem
              key={item.label}
              label={item.label}
              value={item.value}
              maxValue={maxBreakdown}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
