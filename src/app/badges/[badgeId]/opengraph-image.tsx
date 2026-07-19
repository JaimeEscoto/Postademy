import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const alt = "Postademy badge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function BadgeOgImage({ params }: { params: { badgeId: string } }) {
  const badge = await prisma.badge.findUnique({
    where: { id: params.badgeId },
    include: {
      user: { select: { name: true, username: true } },
      post: { select: { title: true, category: { select: { name: true } } } },
    },
  });

  const title = badge?.post.title ?? "Postademy Badge";
  const category = badge?.post.category.name ?? "";
  const userName = badge?.user.name ?? badge?.user.username ?? "A Postademy learner";
  const score = badge?.score ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 60%, #a78bfa 100%)",
          fontFamily: "sans-serif",
          padding: 64,
        }}
      >
        <div style={{ fontSize: 100, display: "flex" }}>🏅</div>
        <div
          style={{
            marginTop: 24,
            fontSize: 56,
            fontWeight: 700,
            color: "white",
            textAlign: "center",
            display: "flex",
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 32,
            color: "#ede9fe",
            display: "flex",
          }}
        >
          {category} · Scored {score}%
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 30,
            color: "white",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ display: "flex" }}>{userName}</span>
          <span style={{ display: "flex", opacity: 0.7 }}>on Postademy</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
