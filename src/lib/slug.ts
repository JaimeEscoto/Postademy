import slugify from "slugify";
import { prisma } from "@/lib/prisma";

export async function generateUniquePostSlug(title: string) {
  const base = slugify(title, { lower: true, strict: true }) || "post";

  let candidate = base;
  let suffix = 0;

  while (await prisma.post.findUnique({ where: { slug: candidate } })) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  return candidate;
}
