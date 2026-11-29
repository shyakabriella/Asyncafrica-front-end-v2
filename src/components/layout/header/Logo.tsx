import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { routes } from "@/lib/constants/navigation";

export default function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href={routes.home} className={`inline-flex min-h-11 shrink-0 items-center ${compact ? "gap-1.5 sm:gap-2.5" : "gap-2.5"} ${light ? "text-white" : "text-brand"}`}>
      <span className={`grid shrink-0 place-items-center rounded-[.65rem] ${compact ? "size-8 sm:size-9" : "size-9"} ${light ? "bg-white text-brand" : "bg-brand text-white"}`}>
        <Icon name="training" className="size-[22px]" />
      </span>
      <span className={`font-extrabold tracking-[-.045em] md:text-xl ${compact ? "text-base sm:text-[1.15rem]" : "text-[1.15rem]"}`}>AsyncAfrica</span>
    </Link>
  );
}
