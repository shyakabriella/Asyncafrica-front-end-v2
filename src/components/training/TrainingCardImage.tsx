import Image from "next/image";
import Icon from "@/components/ui/Icon";
import type { TrainingProgram } from "@/types/training";

export default function TrainingCardImage({ image }: { image: TrainingProgram["image"] }) {
  if (!image || !/^(?:https:\/\/[^/]|\/(?![/\\]))/.test(image.src)) {
    return (
      <div className="grid aspect-[2.35] place-items-center bg-tint text-brand">
        <Icon name="training" className="size-10" />
      </div>
    );
  }

  // Keep API media outside the image optimizer unless it is hosted with the app.
  return (
    <div className="relative aspect-[2.35]">
      <Image src={image.src} alt={image.alt ?? ""} fill sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 420px"
        unoptimized={!image.src.startsWith("/images/")} referrerPolicy="no-referrer" className="object-cover" />
    </div>
  );
}
