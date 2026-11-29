export type AccountUser = {
  id: string;
  name: string;
  email?: string;
  adminRole?: "Administrator" | "CEO";
  /** Exact frontend destinations mapped from verified backend permissions. */
  dashboardGrants: string[];
};

export type AccountSession =
  | { status: "authenticated"; user: AccountUser }
  | { status: "anonymous" | "expired" | "suspended" | "unavailable" };
