"use client";

import { useRouter } from "next/navigation";
import { IconArrowLeft, IconExternalLink } from "@tabler/icons-react";
import { LivePreview } from "@/components/dashboard/live-preview";
import type { Profile, Link as LinkType } from "@/lib/db/schema";

interface MobilePreviewClientProps {
  user: {
    username: string;
    displayName: string | null;
    bio: string | null;
    avatarUrl: string | null;
    plan?: string;
  };
  profile: Profile | null;
  links: LinkType[];
}

export function MobilePreviewClient({ user, profile, links }: MobilePreviewClientProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-zinc-950/90 backdrop-blur-sm px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <IconArrowLeft className="h-4 w-4" />
          Geri
        </button>
        <h1 className="text-sm font-semibold text-white">Önizleme</h1>
        <a
          href={`/${user.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors"
        >
          Ziyaret et
          <IconExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Preview */}
      <div className="flex justify-center px-4 pt-6">
        <LivePreview user={user} profile={profile} links={links} />
      </div>
    </div>
  );
}
