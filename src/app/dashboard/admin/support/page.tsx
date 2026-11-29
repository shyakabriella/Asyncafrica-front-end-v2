import { protectDashboard } from "@/components/auth/DashboardAccess";
import ConversationInbox, { type CommunicationPageProps } from "@/components/support/ConversationInbox";
import { communicationPaths } from "@/lib/communication/sections";

export const metadata = { title: "Support Queue" };
function Page(props: CommunicationPageProps) { return <ConversationInbox section="staff" {...props} />; }
export default protectDashboard(communicationPaths.staff, Page);
