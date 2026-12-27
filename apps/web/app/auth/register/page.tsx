"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setSession } from "@/app/store";
import { Alert, Form } from "react-bootstrap";
import { apiErrorMessage, oauthUrl } from "@/app/lib/api/client";
import * as client from "../client";
import PageLoadingState from "@/components/ui/PageLoadingState";
import GoogleMark from "@/components/ui/GoogleMark";

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if ( formData.password !== formData.confirmPassword ) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const user = await client.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: "tenant",
      });
      dispatch(setSession(user.data || user));
      router.push("/account");
    } catch ( err: unknown ) {
      setError(apiErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  if ( loading ) {
    return <PageLoadingState message="Creating account..."/>;
  }

  return (
    <div className="auth-page">
      <div className="auth-container-narrow">
        <section className="page-header-section auth-header-section">
          <h1 className="auth-title">Create account</h1>
        </section>

        <div className="auth-card">
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleRegister}>
            <Form.Group className="mb-3" controlId="register-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="register-email">
              <Form.Label>Email address</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="register-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="register-confirm-password">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <button
              type="submit"
              className="btn-warm-primary w-100 mb-3"
              disabled={loading}
            >
              {loading ? "Creating account…" : "Create account"}
            </button>

            <div className="auth-divider">or</div>

            <a
              href={oauthUrl("google")}
              className="btn-warm-outline w-100 mb-3"
            >
              <GoogleMark size={20}/>Sign up with Google
            </a>
          </Form>

          <Link href="/auth/login" className="auth-switch">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
