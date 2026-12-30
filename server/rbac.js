/**
 * DartNova Server-Side Role-Based Access Control (RBAC)
 * Never trusts client flags or user-editable user_metadata.role.
 * Authoritative roles are resolved strictly server-side from ADMIN_EMAILS, Supabase app_metadata,
 * or the DB trigger-protected public.profiles.role column.
 */

export const ROLES = Object.freeze({
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin'
});

export const VALID_ROLES = Object.freeze([ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN]);

const ROLE_WEIGHT = Object.freeze({
  [ROLES.USER]: 1,
  [ROLES.MODERATOR]: 2,
  [ROLES.ADMIN]: 3
});

export function isValidRole(role) {
  return typeof role === 'string' && VALID_ROLES.includes(role);
}

export function parseAdminEmails(rawEnv = '') {
  const set = new Set();
  if (typeof rawEnv !== 'string') return set;
  for (const part of rawEnv.split(',')) {
    const email = part.trim().toLowerCase();
    if (email && email.includes('@')) {
      set.add(email);
    }
  }
  return set;
}

/**
 * Resolve a user's authoritative role strictly from server-trusted sources.
 * Explicitly IGNORES user.user_metadata.role because users can mutate their own user_metadata.
 */
export function resolveServerRole(user, { profileRole = null, adminEmails = new Set() } = {}) {
  if (!user) return ROLES.USER;

  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  if (email && adminEmails instanceof Set && adminEmails.has(email)) {
    return ROLES.ADMIN;
  }

  // Server-controlled database role (protected by prevent_role_self_escalation trigger)
  if (isValidRole(profileRole)) {
    return profileRole;
  }

  // Supabase app_metadata is only writable by service-role / server admins
  const appMetaRole = user.app_metadata?.role;
  if (isValidRole(appMetaRole)) {
    return appMetaRole;
  }

  return ROLES.USER;
}

/**
 * Server-side authorization gate: checks whether a user's role satisfies allowedRoles.
 */
export function hasRequiredRole(actualRole, allowedRoles) {
  if (!isValidRole(actualRole)) return false;
  if (Array.isArray(allowedRoles)) {
    return allowedRoles.includes(actualRole);
  }
  if (isValidRole(allowedRoles)) {
    return ROLE_WEIGHT[actualRole] >= ROLE_WEIGHT[allowedRoles];
  }
  return false;
}
