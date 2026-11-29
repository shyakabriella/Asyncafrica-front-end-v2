import Link from "next/link";
import Icon from "@/components/ui/Icon";

type Props = {
  title: string;
  description: string;
  href: string;
  icon: "training" | "work" | "building";
  tone: "blue" | "peach" | "mint";
};

export default function OpportunityCard({ title, description, href, icon, tone }: Props) {
  return (
    <Link href={href} className="category-chip home-interactive group" data-tone={tone}>
      <span className="category-icon grid shrink-0 place-items-center"><Icon name={icon} /></span>
      <span className="min-w-0">
        <span className="block font-bold text-brand md:text-lg">{title}</span>
        <span className="mt-1 hidden text-sm leading-6 text-muted md:block">{description}</span>
      </span>
      <Icon name="arrow" className="ml-auto hidden size-[18px] shrink-0 text-accent md:block" />
    </Link>
  );
}
