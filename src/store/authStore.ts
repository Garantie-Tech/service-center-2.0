"use client";

import { StateMap } from "@/interfaces/GlobalInterface";
import { create } from "zustand";
import { safeJsonParse } from "@/helpers/safeJson";
import { decodeJWT } from "@/helpers/globalHelper";

interface User {
  token: string | null;
  name: string | null;
  id: string | number | null;
  service_centre_id?: string | number | null;
  user_id?: string | number | null;
  user_type?: string | null;
  states?: StateMap;
  permissions?: string[];
}

interface AuthState {
  user: User;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      let tokenClaims: {
        service_centre_id?: string | number | null;
        type?: string | null;
        user_type?: string | null;
      } | null = null;
      try {
        tokenClaims = decodeJWT(token || "");
      } catch {
        tokenClaims = null;
      }
      const parsedUser = safeJsonParse<{
        name: string | null;
        id: string | number | null;
        service_centre_id?: string | number | null;
        user_id?: string | number | null;
        user_type: string | null;
        permissions?: string[];
        states?: StateMap;
      }>(storedUser, {
        name: null,
        id: null,
        user_id: null,
        user_type: null,
        permissions: [],
        states: {},
      });
      const userType =
        tokenClaims?.type ?? tokenClaims?.user_type ?? parsedUser.user_type;
      const serviceCentreId =
        tokenClaims?.service_centre_id ??
        parsedUser.service_centre_id ??
        (userType === "service_centre" ? parsedUser.id : null);
      return {
        token,
        name: parsedUser.name,
        // Keep the legacy `id` field aligned with the linked centre; several
        // existing consumers still use it for center-scoped operations.
        id: tokenClaims?.service_centre_id ?? parsedUser.id,
        service_centre_id: serviceCentreId,
        user_id: parsedUser.user_id ?? null,
        user_type: userType,
        permissions: parsedUser.permissions ?? [],
        states: parsedUser.states ?? {},
      };
    }
    return {
      token: null,
      name: null,
      id: null,
      service_centre_id: null,
      user_id: null,
      user_type: null,
      permissions: [],
      states: {},
    };
  })(),
  isAuthenticated:
    typeof window !== "undefined" ? !!localStorage.getItem("token") : false,
  setUser: (user: User) => {
    let tokenClaims: {
      service_centre_id?: string | number | null;
      type?: string | null;
      user_type?: string | null;
    } | null = null;
    try {
      tokenClaims = decodeJWT(user.token || "");
    } catch {
      tokenClaims = null;
    }
    const userType =
      tokenClaims?.type ?? tokenClaims?.user_type ?? user.user_type;
    const serviceCentreId =
      tokenClaims?.service_centre_id ??
      user.service_centre_id ??
      (userType === "service_centre" ? user.id : null);
    const normalizedUser: User = {
      ...user,
      id: tokenClaims?.service_centre_id ?? user.id,
      service_centre_id: serviceCentreId,
      user_type: userType,
    };
    if (typeof window !== "undefined") {
      localStorage.setItem("token", normalizedUser.token || "");
      localStorage.setItem(
        "user",
        JSON.stringify({
          name: normalizedUser.name,
          id: normalizedUser.id,
          service_centre_id: normalizedUser.service_centre_id,
          user_id: normalizedUser.user_id ?? null,
          user_type: normalizedUser.user_type,
          permissions: normalizedUser.permissions ?? [],
          states: normalizedUser.states ?? {},
        }),
      );
    }
    set({ user: normalizedUser, isAuthenticated: !!normalizedUser.token });
  },
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; max-age=0; secure; samesite=strict";
    }
    set({
      user: {
        token: null,
        name: null,
        id: null,
        service_centre_id: null,
        user_id: null,
        user_type: null,
        permissions: [],
        states: {},
      },
      isAuthenticated: false,
    });
  },
}));
