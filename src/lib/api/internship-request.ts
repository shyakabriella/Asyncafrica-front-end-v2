import { connection } from "next/server";
import { readInternshipResource } from "./internships";

export async function readPublicInternshipResource<T>(load?: () => Promise<T | null>) {
  if (load) await connection();
  return readInternshipResource(load);
}
