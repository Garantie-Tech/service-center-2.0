"use client";

import { useNotification } from "@/context/NotificationProvider";
import {
  requestServiceCentrePasswordReset,
  ServiceCentreOption,
} from "@/services/claimService";
import React, { useState } from "react";

interface ResetServiceCentrePasswordModalProps {
  serviceCentre: ServiceCentreOption;
  onClose: () => void;
}

const maskEmail = (email: string) => {
  const [localPart, domain] = email.split("@");

  if (!localPart || !domain) return email;

  const visiblePart = localPart.slice(0, 1);
  return `${visiblePart}${"*".repeat(Math.max(localPart.length - 1, 3))}@${domain}`;
};

const ResetServiceCentrePasswordModal: React.FC<
  ResetServiceCentrePasswordModalProps
> = ({ serviceCentre, onClose }) => {
  const { notifySuccess, notifyError } = useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReset = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await requestServiceCentrePasswordReset(serviceCentre.value);

      if (!response.success) {
        notifyError(response.error ?? "Unable to send the password reset link.");
        return;
      }

      notifySuccess(
        response.data?.message ??
          "Password reset link sent to the Service Centre email.",
      );
      onClose();
    } catch {
      notifyError("Unable to send the password reset link.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-service-centre-password-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="reset-service-centre-password-title"
              className="text-lg font-semibold text-gray-900"
            >
              Reset Service Centre password
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              A one-time password reset link will be sent to the registered email.
              The current password will remain active until the link is used.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xl leading-none text-gray-400 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close password reset dialog"
          >
            ×
          </button>
        </div>

        <div className="mt-5 rounded-lg bg-gray-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Service Centre
          </p>
          <p className="mt-1 font-semibold text-gray-900">{serviceCentre.title}</p>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-gray-500">
            Reset email
          </p>
          <p className="mt-1 text-sm text-gray-700">
            {serviceCentre.email ? maskEmail(serviceCentre.email) : "Not available"}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn min-h-10 border border-gray-300 bg-white px-5 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={isSubmitting}
            className="btn min-h-10 bg-primaryBlue px-5 text-white hover:bg-blue-700 disabled:bg-gray-300"
          >
            {isSubmitting ? "Sending..." : "Send reset link"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetServiceCentrePasswordModal;
