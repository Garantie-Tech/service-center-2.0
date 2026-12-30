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
        service_centre_id?: string | number;
        type?: string;
        user_type?: string;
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
      return {
        token,
        name: parsedUser.name,
        id: parsedUser.id,
        // The JWT is authoritative for the linked centre. `id` in older
        // persisted sessions may be the service_centre_users account ID.
        service_centre_id:
          tokenClaims?.service_centre_id ??
          parsedUser.service_centre_id ??
          (tokenClaims?.type === "service_centre" ? parsedUser.id : null),
        user_id: parsedUser.user_id ?? null,
        user_type:
          tokenClaims?.type ?? tokenClaims?.user_type ?? parsedUser.user_type,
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
    if (typeof window !== "undefined") {
      localStorage.setItem("token", user.token || "");
      localStorage.setItem(
        "user",
        JSON.stringify({
          name: user.name,
          id: user.id,
          service_centre_id: user.service_centre_id ?? null,
          user_id: user.user_id ?? null,
          user_type: user.user_type,
          permissions: user.permissions ?? [],
          states: user.states ?? {},
        }),
      );
    }
    set({ user, isAuthenticated: !!user.token });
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
