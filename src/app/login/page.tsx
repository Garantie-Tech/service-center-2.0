"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { loginService, LoginCredentials } from "@/services/authService";
import LoginFormLeftSection from "@/components/layout/LoginFormLeftSection";
import LoginFormRightSection from "@/components/layout/LoginFormRightSection";
import { useNotification } from "@/context/NotificationProvider";
import { useGlobalStore } from "@/store/store";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const { notifySuccess, notifyError } = useNotification();
  const setIsLoading = useGlobalStore((state) => state.setIsLoading);
  const setStateOptions = useGlobalStore((state) => state.setStateOptions);

  const handleLogin = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const userData = await loginService(credentials);
      notifySuccess("Login Successful");
      setUser({
        token: userData?.data?.token || null,
        name: userData?.data?.name || null,
        // `id` is the Service Centre ID used for claim ownership checks.
        // Keep the login account ID separate; a ServiceCentreUser ID is not
        // interchangeable with its linked Service Centre ID.
        id: userData?.data?.service_centre_id ?? null,
        service_centre_id: userData?.data?.service_centre_id ?? null,
        user_id: userData?.data?.user_id ?? null,
        user_type: userData?.data?.user_type || null,
        permissions: userData?.data?.permissions ?? [],
        states: userData?.data?.states ?? {},
      });
      setStateOptions(userData?.data?.states);
      localStorage.setItem("states", JSON.stringify(userData?.data?.states));

      router.push("/dashboard");
    } catch (error) {
      if (error instanceof Error) {
        notifyError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen">
      <LoginFormLeftSection />
      <LoginFormRightSection onSubmit={handleLogin} />
    </div>
  );
}
