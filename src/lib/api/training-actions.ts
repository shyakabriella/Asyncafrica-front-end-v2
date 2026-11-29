"use server";

import { getTrainingSource } from "./client";
import { submitTrainingApplication } from "./applications";

export async function applyForTraining(identifier: string, data: FormData) {
  return submitTrainingApplication(getTrainingSource(), identifier, data);
}
