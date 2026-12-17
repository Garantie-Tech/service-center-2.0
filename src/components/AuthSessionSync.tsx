"use client";

import { useEffect } from "react";
import {
  isServiceHeadUserType,
  logoutUser,
} from "@/helpers/globalHelper";

/**
 * Authentication is stored per origin, so a login/logout in one tab changes
 * the session used by every tab. Reload sibling tabs to avoid showing one
 * account's UI while requests run with another account's token.
 */
const AuthSessionSync = () => {
  useEffect(() => {
    let reloadScheduled = false;

    const token = localStorage.getItem("token");
    if (token) {
      let storedUser: {
        id?: number | string | null;
        user_type?: string | null;
      } | null = null;

      try {
        storedUser = JSON.parse(localStorage.getItem("user") || "null");
      } catch {
        storedUser = null;
      }

      const isServiceCentre = storedUser?.user_type === "service_centre";
      const hasValidServiceCentreId =
        Number.isInteger(Number(storedUser?.id)) && Number(storedUser?.id) > 0;
      const isServiceHead = isServiceHeadUserType(storedUser?.user_type);

      if (!((isServiceCentre && hasValidServiceCentreId) || isServiceHead)) {
        // Old or malformed sessions must not leave the app acting as a
        // different account from the identity saved by the current login flow.
        logoutUser();
        return;
      }
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== "token" && event.key !== "user") return;
      if (reloadScheduled) return;

      reloadScheduled = true;
      window.location.reload();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return null;
};

export default AuthSessionSync;
