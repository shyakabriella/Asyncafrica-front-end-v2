import { protectDashboard } from "@/components/auth/DashboardAccess";
import ConversationInbox, { type CommunicationPageProps } from "@/components/support/ConversationInbox";
import { communicationPaths } from "@/lib/communication/sections";

export const metadata = { title: "Support Conversations" };
function Page(props: CommunicationPageProps) { return <ConversationInbox section="support" {...props} />; }
export default protectDashboard(communicationPaths.support, Page);
