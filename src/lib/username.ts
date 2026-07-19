import slugify from "slugify";
import { prisma } from "@/lib/prisma";

export async function generateUniqueUsername(seed: string | null | undefined) {
  const base =
    slugify(seed?.split("@")[0] ?? "learner", {
      lower: true,
      strict: true,
    }) || "learner";

  let candidate = base;
  let suffix = 0;

  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    suffix += 1;
    candidate = `${base}${suffix}`;
  }

  return candidate;
}
