import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Webhook } from "svix";
import { sendEmail, welcomeEmail } from "@/lib/emails";

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{
      email_address: string;
      id: string;
    }>;
    username: string | null;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
    profile_image_url: string | null;
  };
}

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("CLERK_WEBHOOK_SECRET is not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Get the Svix headers
    const svixId = request.headers.get("svix-id");
    const svixTimestamp = request.headers.get("svix-timestamp");
    const svixSignature = request.headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json(
        { error: "Missing webhook verification headers" },
        { status: 400 }
      );
    }

    // Get the body
    const body = await request.text();

    // Verify the webhook
    const wh = new Webhook(webhookSecret);
    let event: ClerkWebhookEvent;

    try {
      event = wh.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as ClerkWebhookEvent;
    } catch {
      console.error("Webhook verification failed");
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const { type, data } = event;

    if (type === "user.created") {
      const email = data.email_addresses?.[0]?.email_address;
      const username =
        data.username || email?.split("@")[0] || `user_${data.id.slice(-8)}`;
      const displayName = [data.first_name, data.last_name]
        .filter(Boolean)
        .join(" ") || null;

      // Create user in our database
      const [newUser] = await db
        .insert(users)
        .values({
          clerkId: data.id,
          email: email || "",
          username,
          displayName,
          avatarUrl: data.image_url || data.profile_image_url || null,
        })
        .returning();

      // Create a default profile with Rise theme
      if (newUser) {
        await db.insert(profiles).values({
          userId: newUser.id,
          themeId: "rise",
          backgroundColor: "#18032b",
          wallpaperStyle: "gradient",
          gradientStartColor: "#18032b",
          gradientEndColor: "#4a0e3a",
          buttonStyle: "rounded",
          buttonShape: "rounded",
          buttonColor: "#e11d6d",
          buttonTextColor: "#ffffff",
          textColor: "#f0abfc",
          titleColor: "#ffffff",
          fontFamily: "Montserrat",
          showBranding: true,
          socialIcons: [],
        });
      }

      // Send welcome email (fire-and-forget)
      if (email) {
        const firstName = data.first_name || displayName || "merhaba";
        sendEmail({
          to: email,
          subject: "Ho\u015f geldin \u{1F44B} Bio linkin haz\u0131r",
          html: welcomeEmail({
            firstName,
            dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to"}/dashboard/my-tiklam`,
          }),
          userId: newUser?.id,
        }).catch(() => {});
      }

      return NextResponse.json({ success: true, action: "user.created" });
    }

    if (type === "user.updated") {
      const email = data.email_addresses?.[0]?.email_address;
      const displayName = [data.first_name, data.last_name]
        .filter(Boolean)
        .join(" ") || null;

      const updateData: Record<string, unknown> = {
        updatedAt: new Date(),
      };

      if (email) updateData.email = email;
      if (data.username) updateData.username = data.username;
      if (displayName) updateData.displayName = displayName;
      if (data.image_url) updateData.avatarUrl = data.image_url;

      await db
        .update(users)
        .set(updateData)
        .where(eq(users.clerkId, data.id));

      return NextResponse.json({ success: true, action: "user.updated" });
    }

    if (type === "user.deleted") {
      const clerkId = data.id;
      if (clerkId) {
        // Find and delete user (cascades will clean up related data)
        const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
        if (user) {
          await db.delete(users).where(eq(users.id, user.id));
        }
      }
      return NextResponse.json({ received: true });
    }

    // Unhandled event type
    return NextResponse.json({ success: true, action: "ignored" });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook işlenirken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
