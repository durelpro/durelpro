export type AppRoleCode =
  | "OWNER"
  | "MANAGER"
  | "SUPPORT"
  | "COURIER"
  | "CUSTOMER";

export type Permission =
  | "catalog:read"
  | "catalog:write"
  | "inventory:write"
  | "orders:read_own"
  | "orders:read_all"
  | "orders:manage"
  | "deliveries:read_assigned"
  | "deliveries:update_assigned"
  | "deliveries:manage_all"
  | "promotions:manage"
  | "users:manage"
  | "settings:manage"
  | "admin:access";

export interface RoleDefinition {
  readonly code: AppRoleCode;
  readonly labelFr: string;
  readonly descriptionFr: string;
  readonly permissions: readonly Permission[];
}

export const ROLE_DEFINITIONS: Record<AppRoleCode, RoleDefinition> = {
  OWNER: {
    code: "OWNER",
    labelFr: "Propriétaire",
    descriptionFr: "Accès complet à la boutique, aux finances, aux rôles et aux paramètres critiques.",
    permissions: [
      "catalog:read",
      "catalog:write",
      "inventory:write",
      "orders:read_own",
      "orders:read_all",
      "orders:manage",
      "deliveries:read_assigned",
      "deliveries:update_assigned",
      "deliveries:manage_all",
      "promotions:manage",
      "users:manage",
      "settings:manage",
      "admin:access",
    ],
  },
  MANAGER: {
    code: "MANAGER",
    labelFr: "Gestionnaire",
    descriptionFr: "Gestion opérationnelle du catalogue, des stocks, des promotions, des commandes et des livraisons.",
    permissions: [
      "catalog:read",
      "catalog:write",
      "inventory:write",
      "orders:read_own",
      "orders:read_all",
      "orders:manage",
      "deliveries:manage_all",
      "promotions:manage",
      "admin:access",
    ],
  },
  SUPPORT: {
    code: "SUPPORT",
    labelFr: "Support",
    descriptionFr: "Assistance client, consultation des commandes et suivi des conversations.",
    permissions: [
      "catalog:read",
      "orders:read_own",
      "orders:read_all",
      "admin:access",
    ],
  },
  COURIER: {
    code: "COURIER",
    labelFr: "Livreur",
    descriptionFr: "Accès restreint aux missions de livraison qui lui sont attribuées.",
    permissions: [
      "catalog:read",
      "orders:read_own",
      "deliveries:read_assigned",
      "deliveries:update_assigned",
    ],
  },
  CUSTOMER: {
    code: "CUSTOMER",
    labelFr: "Client",
    descriptionFr: "Navigation, panier, commandes personnelles, favoris, fidélité et parrainage.",
    permissions: ["catalog:read", "orders:read_own"],
  },
};

export function isAppRoleCode(value: unknown): value is AppRoleCode {
  return (
    value === "OWNER" ||
    value === "MANAGER" ||
    value === "SUPPORT" ||
    value === "COURIER" ||
    value === "CUSTOMER"
  );
}

export function hasPermission(
  role: AppRoleCode | null | undefined,
  permission: Permission
): boolean {
  if (!role) return false;
  const def = ROLE_DEFINITIONS[role];
  return def.permissions.includes(permission);
}

export function canAccessAdmin(role: AppRoleCode | null | undefined): boolean {
  return hasPermission(role, "admin:access");
}

export function canAccessCourierPortal(
  role: AppRoleCode | null | undefined
): boolean {
  return (
    hasPermission(role, "deliveries:read_assigned") ||
    hasPermission(role, "deliveries:manage_all")
  );
}
