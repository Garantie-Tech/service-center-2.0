"use client";

import Header from "@/components/Header";
import { useNotification } from "@/context/NotificationProvider";
import { formatDate } from "@/helpers/dateHelper";
import { isServiceHeadUserType } from "@/helpers/globalHelper";
import {
  isValidServiceCentrePassword,
  SERVICE_CENTRE_PASSWORD_HELP,
} from "@/helpers/passwordHelper";
import { ServiceCenterProfile } from "@/interfaces/GlobalInterface";
import { resetPassword } from "@/services/authService";
import { getServiceCenterProfileData } from "@/services/claimService";
import { useAuthStore } from "@/store/authStore";
import { useGlobalStore } from "@/store/store";
import useSyncAuthenticatedProfile from "@/hooks/useSyncAuthenticatedProfile";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function ProfilePage() {
  useSyncAuthenticatedProfile();
  const [profile, setProfile] = useState<ServiceCenterProfile | null>(null);
  const { setIsLoading, setFilterState, setSelectedDropdown } =
    useGlobalStore();
  const router = useRouter();
  const [showResetPasswordSection, setShowResetPasswordSection] =
    useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const [passwordFields, setPasswordFields] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [formError, setFormError] = useState("");

  const logout = useAuthStore((state) => state.logout);
  const userType = useAuthStore((state) => state.user.user_type);
  const setFilterServiceCentre = useGlobalStore(
    (state) => state.setFilterServiceCentre,
  );

  const handleLogout = () => {
    setFilterState("");
    setFilterServiceCentre("");
    setSelectedDropdown("All Claims");
    logout();
    router.push("/");
  };

  useEffect(() => {
    const getProfileData = async () => {
      try {
        setIsLoading(true);
        const response = await getServiceCenterProfileData();
        if (response.success && response?.data?.data) {
          setProfile(response?.data?.data ?? null);
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Failed to fetch profile data:", error);
        setProfile(null);
      } finally {
        setIsLoading(false);
      }
    };

    getProfileData();
  }, []);

  const handleInputChange = (
    field: keyof typeof passwordFields,
    value: string
  ) => {
    setPasswordFields((prev) => ({ ...prev, [field]: value }));
    setFormError("");
  };

  const handleSubmit = async () => {
    const { currentPassword, newPassword, confirmNewPassword } = passwordFields;

    if (!currentPassword) {
      setFormError("Current password is required.");
      return;
    }

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setFormError("All fields are required.");
      return;
    }

    if (!isValidServiceCentrePassword(newPassword)) {
      setFormError(SERVICE_CENTRE_PASSWORD_HELP);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setFormError("New password and confirm password do not match.");
      return;
    }

    const credentials = {
      currentPassword: currentPassword,
      newPassword: newPassword,
      confirmPassword: confirmNewPassword,
    };

    try {
      setIsLoading(true);
      const response = await resetPassword(credentials);
      if (response?.success == false) {
        notifyError(response?.message ?? "Unable to reset password.");
      }

      if (response?.success) {
        notifySuccess("Password Reset Successfully !");
        setShowResetPasswordSection(false);
        handleLogout();
      }
    } catch (error) {
      if (error instanceof Error) {
        notifyError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const profileAddress = [
    profile?.address?.address_line_1,
    profile?.city,
    profile?.state,
    profile?.pincode,
  ]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(", ");

  return (
    <div className="pb-8">
      <Header onLogout={handleLogout} />
      <div>
        <div className="border-b px-[50px] py-[30px] flex items-center items-start gap-3">
          <Image
            src="/images/chevron-down.svg"
            alt="chevron"
            width={20}
            height={20}
            className="cursor-pointer"
            onClick={() => router.push("/dashboard")}
          />
          <h2 className="text-xl font-semibold text-black">Profile</h2>
        </div>

        <div className="w-[96%] mx-[50px] my-[30px]">
          {/* Service Centre Details */}
          <h3 className="text-lg font-semibold mb-4 text-black">
            Service Centre Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b pb-8 mb-8">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#757575]">Name</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#757575]">Mobile</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.mobile}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-9 md:pt-0">
              <div>
                <p className="text-xs text-[#757575]">Email</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#757575]">Address</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profileAddress || "Address not available"}
                </p>
              </div>
            </div>
          </div>

          {userType === "service_head" && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b pb-8">
              <div>
                <h3 className="text-lg font-semibold text-black">
                  Service Centre operations
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Update contact details for Service Centres assigned to your states.
                </p>
              </div>
              <button
                type="button"
                className="btn bg-primaryBlue text-white hover:bg-blue-700"
                onClick={() => router.push("/service-centres")}
              >
                Manage Service Centres
              </button>
            </div>
          )}

          {/* User Account Details */}
          <h3 className="text-lg font-semibold mb-4 text-black">
            User Account Details
          </h3>
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-8 ${
              showResetPasswordSection ? "border-b pb-8" : ""
            }`}
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#757575]">Mobile</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.user?.[0]?.mobile}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-[#757575]">Password</p>
                  <p className="text-sm font-semibold text-blackContent">
                    ***********
                  </p>
                </div>
                {!isServiceHeadUserType(profile?.user?.[0]?.type) &&
                  (showResetPasswordSection ? (
                    <button
                      className="text-xs text-blue-600 font-medium hover:underline"
                      onClick={() => setShowResetPasswordSection(false)}
                    >
                      Hide
                    </button>
                  ) : (
                    <button
                      className="text-xs text-blue-600 font-medium hover:underline"
                      onClick={() => setShowResetPasswordSection(true)}
                    >
                      Reset Password
                    </button>
                  ))}
              </div>
              <div>
                <p className="text-xs text-[#757575]">Active</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.user?.[0]?.is_active ? "Yes" : "No"}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-9 md:pt-0">
              <div>
                <p className="text-xs text-[#757575]">Email</p>
                <p className="text-sm font-semibold text-blackContent">
                  {profile?.user?.[0]?.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#757575]">Creation Date</p>
                <p className="text-sm font-semibold text-blackContent">
                  {formatDate(String(profile?.user?.[0]?.created_at))}
                </p>
              </div>
            </div>
          </div>

          {/* Password Reset Form */}
          {showResetPasswordSection && (
            <div className="pt-8 w-1/4">
              <h3 className="text-lg font-semibold mb-4 text-black">
                Reset Password
              </h3>

              <div className="mb-4">
                <label className="block text-xs font-medium mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordFields.currentPassword}
                  onChange={(e) =>
                    handleInputChange("currentPassword", e.target.value)
                  }
                  className="input input-bordered text-sm w-full bg-inputBg"
                  placeholder="Enter Current Password"
                  autoComplete="current-password"
                />
              </div>

              <div className="mb-4">
                <label className="block text-xs font-medium mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwordFields.newPassword}
                  onChange={(e) =>
                    handleInputChange("newPassword", e.target.value)
                  }
                  className="input input-bordered text-sm w-full bg-inputBg"
                  placeholder="Enter New Password"
                  maxLength={64}
                  autoComplete="new-password"
                />
              </div>

              <div className="mb-4">
                <label className="block text-xs font-medium mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={passwordFields.confirmNewPassword}
                  onChange={(e) =>
                    handleInputChange("confirmNewPassword", e.target.value)
                  }
                  className="input input-bordered text-sm w-full bg-inputBg"
                  placeholder="Confirm New Password"
                  maxLength={64}
                  autoComplete="new-password"
                />
              </div>

              {formError && (
                <p className="text-sm text-red-500 mb-3">{formError}</p>
              )}

              <p className="text-gray-500 text-xs mb-4">{SERVICE_CENTRE_PASSWORD_HELP}</p>

              <button
                className="btn btn-primary bg-primaryBlue text-white rounded-[8px] w-full"
                onClick={handleSubmit}
              >
                Submit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
