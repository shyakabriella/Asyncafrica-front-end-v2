import { getSession } from "@/lib/auth/session";
import { routes } from "@/lib/constants/navigation";
import MobileBottomNav from "./MobileBottomNav";

export default async function AccountBottomNav() {
  const session = await getSession();
  return <MobileBottomNav accountHref={session.status === "authenticated" ? routes.account : routes.login} />;
}
