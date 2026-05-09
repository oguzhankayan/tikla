"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "./marketing-shell";
import { useState } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export function ClaimLinkInput() {
  const isSignedIn = useMarketingAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");

  if (isSignedIn) {
    return (
      <Link href="/dashboard/my-tiklam">
        <Button variant="accent" size="lg" className="text-base px-8 py-6 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all">
          Panele Git
          <IconArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </Link>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="hero-username" className="sr-only">Kullanıcı adınız</label>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-400 select-none" aria-hidden="true">
          tikla.to/
        </span>
        <input
          type="text"
          id="hero-username"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))}
          placeholder="kullaniciadi"
          className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white pl-[68px] sm:pl-[76px] pr-4 text-base font-medium text-zinc-900 placeholder:text-zinc-300 outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 shadow-sm"
        />
      </div>
      <SignUpButton mode="modal">
        <Button
          variant="accent"
          size="lg"
          className="h-14 whitespace-nowrap rounded-2xl px-8 text-base font-bold shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all"
        >
          Ücretsiz Başla
        </Button>
      </SignUpButton>
    </div>
  );
}
