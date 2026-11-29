import { protectDashboard } from "@/components/auth/DashboardAccess";
import NotificationCenter from "@/components/notifications/NotificationCenter";
import { communicationPaths } from "@/lib/communication/sections";

export const metadata = { title: "Notifications" };
export default protectDashboard(communicationPaths.notifications, NotificationCenter);
