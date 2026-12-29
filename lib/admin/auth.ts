import { AdminRole, AdminUserSession } from "./types";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { MASTER_ADMIN_IDENTITY } from "@/lib/core/user-context";

export const ROLE_PERMISSIONS: Record<AdminRole, {
  canManageUsers: boolean;
  canManageContent: boolean;
  canManageGames: boolean;
  canManageSystem: boolean;
  canViewAnalytics: boolean;
}> = {
  SUPER_ADMIN: {
    canManageUsers: true,
    canManageContent: true,
    canManageGames: true,
    canManageSystem: true,
    canViewAnalytics: true,
  },
  ADMIN: {
    canManageUsers: true,
    canManageContent: true,
    canManageGames: true,
    canManageSystem: false,
    canViewAnalytics: true,
  },
  CONTENT_ADMIN: {
    canManageUsers: false,
    canManageContent: true,
    canManageGames: false,
    canManageSystem: false,
    canViewAnalytics: true,
  },
  MODERATOR: {
    canManageUsers: false,
    canManageContent: false,
    canManageGames: true,
    canManageSystem: false,
    canViewAnalytics: true,
  },
  ANALYST: {
    canManageUsers: false,
    canManageContent: false,
    canManageGames: false,
    canManageSystem: false,
    canViewAnalytics: true,
  },
  ASPIRANT: {
    canManageUsers: false,
    canManageContent: false,
    canManageGames: false,
    canManageSystem: false,
    canViewAnalytics: false,
  },
  USER: {
    canManageUsers: false,
    canManageContent: false,
    canManageGames: false,
    canManageSystem: false,
    canViewAnalytics: false,
  },
};

/**
 * Server-side helper to verify user admin privileges
 */
export async function verifyAdminSession(userId?: string, userEmail?: string): Promise<AdminUserSession | null> {
  const configuredAdminEmail = (process.env.ADMIN_EMAIL || MASTER_ADMIN_IDENTITY.email).trim().toLowerCase();

  // Check if this matches the single master admin identity (both ID and email must match)
  if (
    userId === MASTER_ADMIN_IDENTITY.id &&
    userEmail?.trim().toLowerCase() === configuredAdminEmail
  ) {
    return {
      userId: MASTER_ADMIN_IDENTITY.id,
      email: configuredAdminEmail,
      displayName: MASTER_ADMIN_IDENTITY.fullName,
      role: "SUPER_ADMIN",
      isSuperAdmin: true,
      canManageUsers: true,
      canManageContent: true,
      canManageGames: true,
      canManageSystem: true,
    };
  }

  // If Supabase is configured, check database role
  if (isSupabaseConfigured() && userId) {
    try {
      const supabase = createAdminClient();
      const { data: roleData, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .single();

      if (error || !roleData) {
        return null;
      }

      const role = (roleData.role as AdminRole) || "USER";
      const perms = ROLE_PERMISSIONS[role];
      if (!perms || !perms.canViewAnalytics) {
        return null;
      }

      return {
        userId,
        email: userEmail || "",
        displayName: "Authorized Admin",
        role,
        isSuperAdmin: role === "SUPER_ADMIN",
        canManageUsers: perms.canManageUsers,
        canManageContent: perms.canManageContent,
        canManageGames: perms.canManageGames,
        canManageSystem: perms.canManageSystem,
      };
    } catch {
      return null;
    }
  }

  return null;
}

