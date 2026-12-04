"use client";

import {
  completeServiceCentrePasswordReset,
} from "@/services/claimService";
import {
  isValidServiceCentrePassword,
  SERVICE_CENTRE_PASSWORD_HELP,
} from "@/helpers/passwordHelper";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ResetServiceCentrePasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This password reset link is invalid.");
      return;
    }

    if (!isValidServiceCentrePassword(newPassword)) {
      setError(SERVICE_CENTRE_PASSWORD_HELP);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Password and confirmation password do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await completeServiceCentrePasswordReset(
        token,
        newPassword,
        confirmPassword,
      );

      if (!response.success) {
        setError(response.message ?? "This password reset link is invalid or has expired.");
        return;
      }

      setIsCompleted(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Unable to complete the password reset. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-primaryBlue">
          Service Centre Portal
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">
          Reset password
        </h1>

        {isCompleted ? (
          <div className="mt-6">
            <p className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
              Password reset completed successfully. You can now sign in with your new password.
            </p>
            <Link
              href="/"
              className="btn mt-6 w-full bg-primaryBlue text-white hover:bg-blue-700"
            >
              Go to login
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-gray-800">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="input input-bordered h-12 w-full bg-inputBg text-sm"
                autoComplete="new-password"
                maxLength={64}
                required
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-gray-800">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="input input-bordered h-12 w-full bg-inputBg text-sm"
                autoComplete="new-password"
                maxLength={64}
                required
              />
            </div>

            <p className="text-xs text-gray-500">{SERVICE_CENTRE_PASSWORD_HELP}</p>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn min-h-11 w-full bg-primaryBlue text-white hover:bg-blue-700 disabled:bg-gray-300"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
