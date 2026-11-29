export const agentSections = {
  profile: "Profile",
  referrals: "Referrals",
  "referrals/links": "Referral links",
  applications: "Applications",
  enrollments: "Enrollments",
  commissions: "Agent commissions",
  payments: "Commission payments",
  wallet: "Wallet",
  withdrawals: "Withdrawals",
  reports: "Reports",
  notifications: "Notifications",
  settings: "Settings",
} as const;

export type AgentSection = keyof typeof agentSections;
export const agentPath = "/dashboard/agent";
export const agentSectionPath = (section: AgentSection) => agentPath + "/" + section;
