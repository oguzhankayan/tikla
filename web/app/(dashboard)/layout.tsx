import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { eq, and, count } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ToastProvider } from "@/components/ui/toast";
import { UserAvatarProvider } from "@/components/dashboard/user-avatar-context";
import { TrackingScripts } from "@/components/tracking-scripts";
import { ClerkProviderWrapper } from "@/components/clerk-provider-wrapper";

export const metadata: Metadata = {
  title: {
    default: "Panel",
    template: "%s | Tıkla",
  },
  robots: { index: false, follow: false },
};

async function getAuthState() {
  try {
    const { userId } = await auth();
    return { userId, error: null };
  } catch (e) {
    return { userId: null, error: `auth() failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}

async function getDbUser() {
  try {
    const user = await getCurrentUser();
    return { user, error: null };
  } catch (e) {
    return { user: null, error: `getCurrentUser() failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authState = await getAuthState();

  // Not logged in at all — redirect to sign-in
  if (!authState.userId && !authState.error) redirect("/sign-in");

  // Auth itself failed — show debug info
  if (authState.error) {
    return <DebugScreen title="Oturum açılamadı" error={authState.error} />;
  }

  const dbState = await getDbUser();

  if (dbState.error || !dbState.user) {
    return (
      <DebugScreen
        title="Hesabın yüklenemedi"
        error={dbState.error || "Kullanıcı bilgileri alınamadı. Lütfen sayfayı yenile."}
        showRefresh
      />
    );
  }

  // Redirect to onboarding if not completed
  if (!dbState.user.onboardingCompleted) {
    redirect("/onboarding");
  }

  // Count unread messages
  const [unreadResult] = await db
    .select({ value: count() })
    .from(contactMessages)
    .where(and(eq(contactMessages.userId, dbState.user.id), eq(contactMessages.isRead, false)));

  const unreadMessages = unreadResult?.value ?? 0;

  return (
    <ClerkProviderWrapper>
      <ToastProvider>
        <UserAvatarProvider avatarUrl={dbState.user.avatarUrl} unreadMessages={unreadMessages}>
          <div data-dashboard className="min-h-[100dvh] bg-zinc-950">
            <Sidebar userPlan={dbState.user.plan} />
            <main className="lg:pl-[232px] pb-20 lg:pb-0">{children}</main>
          </div>
          <TrackingScripts />
        </UserAvatarProvider>
      </ToastProvider>
    </ClerkProviderWrapper>
  );
}

function DebugScreen({ title, error, showRefresh }: { title: string; error: string; showRefresh?: boolean }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="text-3xl font-bold tracking-tight">
          <span className="text-brand-500 font-bold">
            Tıkla
          </span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900 p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-left">
            <pre className="text-xs text-rose-400 whitespace-pre-wrap break-all font-mono">
              {error}
            </pre>
          </div>
          {showRefresh && (
            <a
              href="/dashboard/my-tiklam"
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
            >
              Tekrar Dene
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
