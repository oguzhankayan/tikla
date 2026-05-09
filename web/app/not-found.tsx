import Link from "next/link";
import { IconLayoutDashboard, IconHome,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-center">
      {/* Broken link illustration */}
      <div className="relative mb-8">
        <svg
          width="200"
          height="200"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
          aria-hidden="true"
        >
          {/* Background circle */}
          <circle cx="100" cy="100" r="90" className="fill-brand-50" />
          <circle
            cx="100"
            cy="100"
            r="90"
            className="stroke-brand-100"
            strokeWidth="2"
            fill="none"
          />

          {/* Left chain link */}
          <rect
            x="30"
            y="80"
            width="60"
            height="40"
            rx="20"
            className="stroke-brand-500"
            strokeWidth="6"
            fill="none"
            transform="rotate(-15 60 100)"
          />

          {/* Right chain link - offset to show "broken" */}
          <rect
            x="110"
            y="80"
            width="60"
            height="40"
            rx="20"
            className="stroke-brand-300"
            strokeWidth="6"
            fill="none"
            strokeDasharray="8 4"
            transform="rotate(15 140 100)"
          />

          {/* Break marks */}
          <line
            x1="88"
            y1="85"
            x2="95"
            y2="78"
            className="stroke-brand-400"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="105"
            y1="122"
            x2="112"
            y2="115"
            className="stroke-brand-400"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="92"
            y1="75"
            x2="96"
            y2="70"
            className="stroke-brand-300"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="108"
            y1="128"
            x2="112"
            y2="123"
            className="stroke-brand-300"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Sparkle dots */}
          <circle cx="75" cy="65" r="3" className="fill-brand-400" />
          <circle cx="130" cy="135" r="2.5" className="fill-brand-300" />
          <circle cx="50" cy="130" r="2" className="fill-brand-200" />
          <circle cx="155" cy="70" r="2" className="fill-brand-200" />
        </svg>
      </div>

      {/* 404 text */}
      <h1 className="mb-2 text-7xl font-extrabold tracking-tight text-brand-600 sm:text-8xl">
        404
      </h1>

      {/* Title */}
      <h2 className="mb-3 text-2xl font-bold text-zinc-800 sm:text-3xl">
        Sayfa Bulunamadı
      </h2>

      {/* Description */}
      <p className="mb-10 max-w-md text-base text-zinc-500 sm:text-lg">
        Aradığınız sayfa mevcut değil veya kaldırılmış olabilir.
      </p>

      {/* Action buttons */}
      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <Link href="/">
          <Button variant="primary" size="lg">
            <IconHome className="mr-2 h-4 w-4" />
            Ana Sayfaya Dön
          </Button>
        </Link>

        <Link href="/dashboard/my-tiklam">
          <Button variant="secondary" size="lg">
            <IconLayoutDashboard className="mr-2 h-4 w-4" />
            Panele Git
          </Button>
        </Link>
      </div>
    </div>
  );
}
