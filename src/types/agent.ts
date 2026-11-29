export type AgentContext = { agentId: string };
export type Money = { amount: string; currency: string };
export type AgentRecord = {
  id: string;
  title: string;
  reference?: string;
  referralReference?: string;
  program?: string;
  institution?: string;
  studentDisplayName?: string;
  date?: string;
  status?: string;
  attributionStatus?: string;
  enrollmentStatus?: string;
  eligibilityStatus?: string;
  paymentStatus?: string;
  amount?: Money;
  message?: string;
};
export type AgentPage = {
  records: AgentRecord[];
  hasNext: boolean;
  supportsSearch: boolean;
  statuses: string[];
  balances: { kind: string; money: Money }[];
};
