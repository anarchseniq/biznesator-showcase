/**
 * Hierarchical Resource Access Control
 * ------------------------------------
 * Excerpt from the Biznesator platform (server side).
 *
 * A single entry point — `checkResourceAccess` — resolves the effective
 * permission a user has on ANY resource type by evaluating three sources
 * in priority order:
 *
 *   1. Ownership          → implicit ADMIN
 *   2. Direct share        → explicit READ / WRITE / ADMIN grant
 *   3. Inherited share     → walk up the folder / workspace hierarchy
 *
 * The same function backs REST authorization, the real-time collaboration
 * server (WebSocket), and link-based sharing, so permission logic lives in
 * exactly one place.
 *
 * NOTE: This is a trimmed, self-contained excerpt for portfolio purposes.
 */

export type Permission = "READ" | "WRITE" | "ADMIN";

export type ResourceType =
  | "STRATEGY_SPACE"
  | "DOCUMENT"
  | "DOCUMENT_FOLDER"
  | "STRATEGY_SPACE_DOCUMENT"
  | "STRATEGY_SPACE_FOLDER";

const PERMISSION_LEVEL: Record<Permission, number> = {
  READ: 1,
  WRITE: 2,
  ADMIN: 3,
};

export function hasPermission(actual: Permission, required: Permission): boolean {
  return PERMISSION_LEVEL[actual] >= PERMISSION_LEVEL[required];
}

export interface AccessResult {
  allowed: boolean;
  permission: Permission | null;
  isOwner: boolean;
}

/**
 * Resolve the effective permission for a user on a resource.
 * Owner > direct share > inherited share.
 */
export async function checkResourceAccess(
  userId: string,
  resourceType: ResourceType,
  resourceId: string,
  requiredPermission: Permission,
): Promise<AccessResult> {
  // 1. Ownership implies full control.
  if (await isOwner(userId, resourceType, resourceId)) {
    return { allowed: true, permission: "ADMIN", isOwner: true };
  }

  // 2. Explicit share on this exact resource.
  const direct = await findDirectShare(userId, resourceType, resourceId);
  if (direct) {
    return {
      allowed: hasPermission(direct, requiredPermission),
      permission: direct,
      isOwner: false,
    };
  }

  // 3. Inherited access from an ancestor folder / workspace.
  const inherited = await resolveInheritedAccess(userId, resourceType, resourceId);
  if (inherited) {
    return {
      allowed: hasPermission(inherited, requiredPermission),
      permission: inherited,
      isOwner: false,
    };
  }

  return { allowed: false, permission: null, isOwner: false };
}

/**
 * Walk up the containment hierarchy (document → folder → workspace) until a
 * share is found or the root is reached. Each level first checks for a direct
 * grant, then recurses into its own parent.
 */
async function resolveInheritedAccess(
  userId: string,
  resourceType: ResourceType,
  resourceId: string,
): Promise<Permission | null> {
  for (const ancestor of await getAncestors(resourceType, resourceId)) {
    const grant =
      (await findDirectShare(userId, ancestor.type, ancestor.id)) ??
      (await resolveInheritedAccess(userId, ancestor.type, ancestor.id));
    if (grant) return grant;
  }
  return null;
}

// --- Storage-layer helpers (implementations omitted in this excerpt) ---
//
// isOwner()        → true when the user directly owns the resource.
// findDirectShare()→ returns an explicit Permission grant, if any.
// getAncestors()   → returns the parent resources to inherit access from.
declare function isOwner(
  userId: string,
  type: ResourceType,
  id: string,
): Promise<boolean>;

declare function findDirectShare(
  userId: string,
  type: ResourceType,
  id: string,
): Promise<Permission | null>;

declare function getAncestors(
  type: ResourceType,
  id: string,
): Promise<Array<{ type: ResourceType; id: string }>>;
