import type { ReactNode } from "react";
import MobileFilterDialog from "@/components/ui/MobileFilterDialog";

export default function TrainingMobileFilters({ children }: { children: ReactNode }) {
  return <MobileFilterDialog id="training-filters-title">{children}</MobileFilterDialog>;
}
