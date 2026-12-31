import {
  clearUserScopedBrowserData,
  LAST_OWNER_STORAGE_KEY,
} from "./account-isolation";

export interface CadetProfile {
  id: string;
  email: string;
  fullName: string;
  targetYear: number;
  optionalSubject?: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN" | "CONTENT_ADMIN" | "MODERATOR" | "ANALYST";
  streakDays?: number;
  longestStreak?: number;
  dailyGoalHours?: number;
  rankTier?: string;
  avatarUrl?: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface StoredUserRecord extends CadetProfile {
  passwordHash?: string;
  salt?: string;
}

export const MASTER_ADMIN_IDENTITY = {
  email: "whynotupsc@wacky.com",
  role: "SUPER_ADMIN" as const,
  fullName: "WhyNotUPSC Master Administrator",
  id: "admin_whynotupsc_master",
};

const ACTIVE_USER_STORAGE_KEY = "whynotupsc_active_user";
const CADET_PROFILES_REGISTRY_KEY = "whynotupsc_cadet_profiles";

/**
 * SHA-256 hash helper with salt (used strictly for local offline profiles in browser contexts).
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + ":" + salt + ":whynotupsc_sec_token");
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  throw new Error("Secure Web Crypto API is unavailable in this environment.");
}

export class UserSessionManager {
  private static cachedUser: CadetProfile | null = null;
  private static isHydrating = false;

  /**
   * Retrieves the currently active logged-in cadet profile synchronously, or null
   */
  public static getActiveUser(): CadetProfile | null {
    if (typeof window === "undefined") {
      return null;
    }

    if (this.cachedUser) {
      return this.cachedUser;
    }

    try {
      const stored = localStorage.getItem(ACTIVE_USER_STORAGE_KEY) || sessionStorage.getItem(ACTIVE_USER_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.cachedUser = parsed;
        return parsed;
      }
    } catch {}

    return null;
  }

  /**
   * Asynchronously hydrates the user session on page load / refresh
   * Prevents false logouts when refreshing pages
   */
  public static async hydrateSession(): Promise<CadetProfile | null> {
    if (typeof window === "undefined") return null;

    const current = this.getActiveUser();
    if (current) {
      // Refresh cached user against authoritative server session cookie
      void this.fetchRemoteSession().then((res) => {
        if (!res.checked) return;
        if (res.user) {
          this.setActiveUser(res.user);
        } else {
          this.clearLocalSession();
        }
      });
      return current;
    }

    if (this.isHydrating) {
      return this.cachedUser;
    }

    this.isHydrating = true;
    try {
      const res = await this.fetchRemoteSession();
      if (res.checked && res.user) {
        this.setActiveUser(res.user);
        return res.user;
      }
    } catch (e) {
      console.warn("[UserSessionManager] Session hydration error:", e);
    } finally {
      this.isHydrating = false;
    }

    return null;
  }

  private static clearLocalSession() {
    if (typeof window === "undefined") return;
    try {
      this.cachedUser = null;
      localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      sessionStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("whynotupsc_user_changed", { detail: null }));
    } catch {}
  }

  /**
   * Queries the server session endpoint using HttpOnly session cookies
   */
  private static async fetchRemoteSession(): Promise<{
    checked: boolean;
    user: CadetProfile | null;
  }> {
    try {
      const res = await fetch("/api/auth/session", { credentials: "same-origin" });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          return { checked: true, user: json.data?.user || null };
        }
      }
    } catch {}
    return { checked: false, user: null };
  }

  /**
   * Check if current client-cached session reflects an admin role (UI hint only; server always re-verifies)
   */
  public static isMasterAdmin(): boolean {
    const user = this.getActiveUser();
    if (!user) return false;
    const emailNorm = (user.email || "").toLowerCase();
    return (
      emailNorm === MASTER_ADMIN_IDENTITY.email.toLowerCase() ||
      user.role === "SUPER_ADMIN" ||
      user.role === "ADMIN"
    );
  }

  /**
   * Sets the active cadet profile in local and session stores
   */
  public static setActiveUser(cadet: CadetProfile) {
    if (typeof window === "undefined") return;
    try {
      const previousOwnerId = localStorage.getItem(LAST_OWNER_STORAGE_KEY);
      if (previousOwnerId && previousOwnerId !== cadet.id) {
        clearUserScopedBrowserData();
      }
      localStorage.setItem(LAST_OWNER_STORAGE_KEY, cadet.id);

      const updated: CadetProfile = {
        ...cadet,
        lastActiveAt: new Date().toISOString(),
      };
      this.cachedUser = updated;
      localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(updated));
      sessionStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(updated));
      this.registerCadetProfile(updated);
      window.dispatchEvent(new CustomEvent("whynotupsc_user_changed", { detail: updated }));
    } catch {}
  }

  /**
   * Clear active user session (Logout) and wipe user-scoped browser caches
   */
  public static logout() {
    if (typeof window === "undefined") return;
    try {
      this.cachedUser = null;
      localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      sessionStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      localStorage.removeItem(LAST_OWNER_STORAGE_KEY);
      clearUserScopedBrowserData();
      void fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      window.dispatchEvent(new CustomEvent("whynotupsc_user_changed", { detail: null }));
    } catch {}
  }

  /**
   * Get all registered cadet profiles on this installation
   */
  public static getAllRegisteredCadets(): CadetProfile[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(CADET_PROFILES_REGISTRY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map(({ passwordHash, salt, ...profile }: StoredUserRecord) => profile);
        }
      }
    } catch {}
    return [];
  }

  /**
   * Register or update a cadet account in local store
   */
  public static registerCadetProfile(cadet: StoredUserRecord) {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(CADET_PROFILES_REGISTRY_KEY);
      let list: StoredUserRecord[] = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(list)) list = [];

      const existingIdx = list.findIndex(
        (c) => c.id === cadet.id || c.email.toLowerCase() === cadet.email.toLowerCase()
      );

      if (existingIdx >= 0) {
        list[existingIdx] = { ...list[existingIdx], ...cadet };
      } else {
        list.push(cadet);
      }
      localStorage.setItem(CADET_PROFILES_REGISTRY_KEY, JSON.stringify(list));
    } catch {}
  }

  /**
   * Authenticate against local or master credentials
   */
  public static async authenticateLocal(
    emailInput: string,
    passwordInput: string
  ): Promise<{ success: boolean; user?: CadetProfile; error?: string }> {
    const emailNorm = emailInput.trim().toLowerCase();

    // Master administrator authentication must always go through the server API.
    if (emailNorm === MASTER_ADMIN_IDENTITY.email.toLowerCase()) {
      return {
        success: false,
        error: "Administrator sign-in must be verified by the server.",
      };
    }

    // Check Local Registered Users
    if (typeof window === "undefined") {
      return { success: false, error: "Authentication service unavailable." };
    }

    try {
      const stored = localStorage.getItem(CADET_PROFILES_REGISTRY_KEY);
      const list: StoredUserRecord[] = stored ? JSON.parse(stored) : [];
      const userRecord = list.find((u) => u.email.toLowerCase() === emailNorm);

      if (!userRecord) {
        return {
          success: false,
          error: "No registered account found with this email. Please create an account.",
        };
      }

      if (userRecord.passwordHash && userRecord.salt) {
        const testHash = await hashPassword(passwordInput, userRecord.salt);
        if (testHash !== userRecord.passwordHash) {
          return { success: false, error: "Invalid password. Please check your credentials." };
        }
      }

      const { passwordHash, salt, ...profile } = userRecord;
      this.setActiveUser(profile);
      return { success: true, user: profile };
    } catch {
      return { success: false, error: "Authentication error occurred. Please try again." };
    }
  }

  /**
   * Register a new cadet with hashed credentials
   */
  public static async registerLocal(params: {
    email: string;
    password: string;
    fullName: string;
    targetYear: number;
    optionalSubject?: string;
  }): Promise<{ success: boolean; user?: CadetProfile; error?: string }> {
    const emailNorm = params.email.trim().toLowerCase();

    if (emailNorm === MASTER_ADMIN_IDENTITY.email.toLowerCase()) {
      return {
        success: false,
        error: "This email address is reserved for the platform administrator.",
      };
    }

    if (typeof window === "undefined") {
      return { success: false, error: "Registration service unavailable." };
    }

    try {
      const stored = localStorage.getItem(CADET_PROFILES_REGISTRY_KEY);
      const list: StoredUserRecord[] = stored ? JSON.parse(stored) : [];

      if (list.some((u) => u.email.toLowerCase() === emailNorm)) {
        return {
          success: false,
          error: "An account with this email already exists. Please sign in instead.",
        };
      }

      const salt = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      const passwordHash = await hashPassword(params.password, salt);
      const userId = `cadet_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

      const newRecord: StoredUserRecord = {
        id: userId,
        email: emailNorm,
        fullName: params.fullName.trim() || "Cadet Aspirant",
        targetYear: params.targetYear,
        optionalSubject: params.optionalSubject?.trim() || "General Studies",
        role: "USER",
        passwordHash,
        salt,
        createdAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      };

      this.registerCadetProfile(newRecord);

      const { passwordHash: _, salt: __, ...profile } = newRecord;
      this.setActiveUser(profile);
      return { success: true, user: profile };
    } catch {
      return { success: false, error: "Failed to create cadet profile. Please try again." };
    }
  }

  /**
   * Get user-scoped storage key to ensure complete data isolation across multiple users
   */
  public static getUserScopedKey(baseKey: string, customUserId?: string): string {
    const active = typeof window !== "undefined" ? this.getActiveUser() : null;
    const userId = customUserId || active?.id || "guest";
    return `${baseKey}_${userId}`;
  }
}
