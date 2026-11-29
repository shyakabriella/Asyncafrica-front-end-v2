import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { communicationPaths } from "@/lib/communication/sections";
import { readNotifications } from "@/lib/communication/service";
import NotificationDropdown from "./NotificationDropdown";

export default async function DashboardNotifications() {
  const result = await readNotifications(1);
  if (result.status !== "ready") return <Link href={communicationPaths.notifications} prefetch={false} aria-label="Notifications"
    className="grid min-h-11 min-w-11 place-items-center rounded-lg border border-line text-brand"><Icon name="bell" /></Link>;
  return <NotificationDropdown unread={result.data.unread} recent={result.data.items.slice(0, 4).map(({ id, title, read }) => ({ id, title, read }))} />;
}
