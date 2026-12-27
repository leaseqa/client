"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RootState, setSession, signOut } from "@/app/store";
import { Col, Form, Row } from "react-bootstrap";
import PageLoadingState from "@/components/ui/PageLoadingState";
import { apiErrorMessage } from "@/app/lib/api/client";
import * as client from "./client";
import ActivityTimeline from "./components/ActivityTimeline";
import PasswordCard from "./components/PasswordCard";
import { initialsFor } from "@/app/lib/initials";

export default function AccountPage() {
  const router = useRouter();
  const dispatch = useDispatch();

  const session = useSelector((state: RootState) => state.session);
  const user = session.user;
  const isAuthenticated = session.status === "authenticated" && !!user;

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activityItems, setActivityItems] = useState<client.ActivityItem[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  // Only the name is editable: PATCH /users/me takes username and avatarUrl
  // and rejects anything else, so sending the email made every save fail.
  const [profileForm, setProfileForm] = useState({ name: user?.name || "" });

  useEffect(() => {
    setProfileForm({ name: user?.name || "" });
  }, [user]);

  const loadActivity = useCallback(async () => {
    if ( !isAuthenticated ) {
      setActivityItems([]);
      setActivityError("");
      setActivityLoading(false);
      return;
    }
    setActivityLoading(true);
    setActivityError("");
    try {
      const items = await client.fetchActivity();
      setActivityItems(items);
    } catch ( err: unknown ) {
      setActivityError(
        apiErrorMessage(err, "Failed to load activity."),
      );
    } finally {
      setActivityLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadActivity();
  }, [loadActivity]);

  // Without an account there is no profile, password or history to show, so
  // arriving here without one leads to sign in. Signing out is not an arrival:
  // it goes home, and once this page has had an account it must not race that.
  // No `next`: signing in lands here anyway, and a guest who goes on as a guest
  // must not be sent back to a page that sends them to sign in.
  const hadAccount = useRef(false);
  useEffect(() => {
    if ( isAuthenticated ) {
      hadAccount.current = true;
    } else if ( session.status !== "loading" && !hadAccount.current ) {
      router.replace("/auth/login");
    }
  }, [isAuthenticated, session.status, router]);

  const handleLogout = async () => {
    try {
      await client.logout();
    } finally {
      dispatch(signOut());
      router.push("/");
    }
  };

  const handleSaveProfile = async () => {
    setError("");
    setSaving(true);
    try {
      const response = await client.updateCurrentUser({ username: profileForm.name });
      const updatedUser = (response as any)?.data || response;
      dispatch(setSession(updatedUser));
      setEditMode(false);
    } catch ( err: any ) {
      setError(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setError("");
    setProfileForm({ name: user?.name || "" });
    setEditMode(false);
  };

  if ( !isAuthenticated ) {
    return (
      <PageLoadingState
        message={session.status === "loading" ? "Loading account…" : "Redirecting…"}
      />
    );
  }

  return (
    <div className="account-page">
      {/* The masthead is the profile: the name is edited where it is shown. */}
      <section className="page-header-section account-header-row">
        <div className="account-identity">
          <div className="account-avatar" aria-hidden="true">
            {initialsFor(user.name)}
          </div>
          <div className="account-identity-copy">
            <h1 className="qa-page-title">
              {editMode ? (
                <Form.Control
                  aria-label="Name"
                  className="account-name-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ name: e.target.value })}
                  disabled={saving}
                />
              ) : (
                user.name
              )}
            </h1>
            <p className="qa-page-sub">{user.email}</p>
            {/* Tenant is what everyone is by default; only the others say something. */}
            {user.role !== "tenant" && (
              <span className="info-role-pill">{user.role}</span>
            )}
            {error && <p className="account-error" role="alert">{error}</p>}
          </div>
        </div>
        <div className="account-header-actions">
          {editMode ? (
            <>
              <button
                className="btn-warm-primary"
                disabled={saving}
                onClick={handleSaveProfile}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              <button
                className="btn-warm-outline"
                disabled={saving}
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <Link href="/ai-review" className="btn-warm-primary">
                Review my lease
              </Link>
              <button
                className="btn-warm-outline"
                onClick={() => {
                  setError("");
                  setEditMode(true);
                }}
              >
                Edit profile
              </button>
              <button className="btn-warm-highlight" onClick={handleLogout}>
                Sign out
              </button>
            </>
          )}
        </div>
      </section>

      <Row className="gy-5 gx-lg-5">
        <Col lg={7}>
          <ActivityTimeline
            items={activityItems}
            loading={activityLoading}
            error={activityError}
            onRetry={() => {
              void loadActivity();
            }}
          />
        </Col>
        <Col lg={5}>
          <PasswordCard hasPassword={user.hasPassword}/>
        </Col>
      </Row>
    </div>
  );
}
