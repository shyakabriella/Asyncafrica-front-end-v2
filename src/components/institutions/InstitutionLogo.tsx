import Image from "next/image";
import Icon from "@/components/ui/Icon";
import type { Institution } from "@/types/institution";

export default function InstitutionLogo({ logo, large = false }: { logo?: Institution["logo"]; large?: boolean }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-tint text-brand ${large ? "size-16 sm:size-20" : "size-12"}`}>
      {logo ? (
        <Image src={logo.src} alt={logo.alt ?? ""} fill unoptimized loading={large ? "eager" : "lazy"}
          referrerPolicy="no-referrer" className="bg-surface object-contain" />
      ) : <Icon name="building" className={large ? "size-8" : "size-6"} />}
    </span>
  );
}
