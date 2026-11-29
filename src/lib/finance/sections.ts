export const financeSections = {
  "institution-commissions": "Institution commissions",
  "payment-verification": "Payment verification",
  "agent-commissions": "Agent commissions",
  receivables: "Accounts receivable",
  payables: "Accounts payable",
  expenses: "Expenses",
  "trainer-payments": "Trainer payments",
  transactions: "Transactions",
  reconciliation: "Reconciliation",
  reports: "Financial reports",
  audit: "Financial audit",
  settings: "Finance settings",
} as const;

export const sharedFinanceSections = {
  "institution-commissions": "commissions",
  "payment-verification": "commission-payments",
  "agent-commissions": "agent-commissions",
} as const;

export type FinanceSection = keyof typeof financeSections;
export type FinanceReadSection = Exclude<FinanceSection, keyof typeof sharedFinanceSections | "settings"> | "overview";
export const financePath = "/dashboard/admin/finance";
export const financeSectionPath = (section: FinanceSection) => financePath + "/" + section;

export const financeNavigation = Object.fromEntries(Object.entries(financeSections).map(([section, label]) => ["finance/" + section, label]));
