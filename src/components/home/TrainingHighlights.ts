import { cache } from "react";
import { getTrainingSource } from "@/lib/api/client";
import { loadTrainingCatalog } from "@/lib/api/training";

export const getTrainingHighlights = cache(() => loadTrainingCatalog(getTrainingSource()));
