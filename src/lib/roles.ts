export function normalizeRole(role?: string | null) {
  return role?.trim().toLowerCase() || "";
}

export function canAccessBorrower(role?: string | null) {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === "borrower" || normalizedRole === "both";
}

export function canAccessLender(role?: string | null) {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === "lender" || normalizedRole === "both";
}

export function canAccessAdmin(role?: string | null) {
  return normalizeRole(role) === "admin";
}
