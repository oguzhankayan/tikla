import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { users, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getImageUrl } from "@/lib/image-url";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    let displayName = "Tıkla";
    let bio = "Bağlantılarını Tek Yerden Yönet";
    let avatarUrl: string | null = null;

    if (username) {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username));

      if (user) {
        displayName = user.displayName || `@${user.username}`;
        bio = user.bio || "Bağlantılarıma göz at";
        avatarUrl = user.avatarUrl;
      }
    }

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
            background: "linear-gradient(135deg, #6c47ff 0%, #9775ff 50%, #5a35e6 100%)",
            fontFamily: "sans-serif",
          }}
        >
          {/* Background pattern */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              opacity: 0.1,
              background:
                "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px), radial-gradient(circle at 40% 80%, white 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />

          {/* Glass card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "48px 64px",
              borderRadius: "32px",
              background: "rgba(255, 255, 255, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(20px)",
              maxWidth: "800px",
            }}
          >
            {/* Avatar */}
            {avatarUrl && (
              <img
                src={getImageUrl(avatarUrl, 128)}
                alt=""
                width={96}
                height={96}
                style={{
                  borderRadius: "50%",
                  border: "3px solid rgba(255, 255, 255, 0.3)",
                  marginBottom: "24px",
                  objectFit: "cover",
                }}
              />
            )}

            {/* Display name */}
            <div
              style={{
                fontSize: "48px",
                fontWeight: 700,
                color: "white",
                textAlign: "center",
                lineHeight: 1.2,
                marginBottom: "12px",
              }}
            >
              {displayName}
            </div>

            {/* Bio */}
            <div
              style={{
                fontSize: "22px",
                color: "rgba(255, 255, 255, 0.8)",
                textAlign: "center",
                lineHeight: 1.4,
                maxWidth: "600px",
              }}
            >
              {bio}
            </div>
          </div>

          {/* Tıkla branding at bottom */}
          <div
            style={{
              position: "absolute",
              bottom: "32px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "rgba(255, 255, 255, 0.5)",
              fontSize: "18px",
            }}
          >
            tikla.to
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error("OG image generation error:", error);

    // Fallback OG image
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
            background: "linear-gradient(135deg, #6c47ff 0%, #9775ff 50%, #5a35e6 100%)",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              color: "white",
            }}
          >
            Tıkla
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "rgba(255, 255, 255, 0.8)",
              marginTop: "12px",
            }}
          >
            Bağlantılarını Tek Yerden Yönet
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  }
}
