import Link from "next/link";
import { IconLayoutDashboard } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-7xl font-extrabold tracking-tight text-brand-500 sm:text-8xl">
        404
      </h1>

      <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
        Sayfa Bulunamadı
      </h2>

      <p className="mb-10 max-w-md text-base text-zinc-400 sm:text-lg">
        Aradığınız sayfa mevcut değil veya kaldırılmış olabilir.
      </p>

      <Link href="/dashboard/my-tiklam">
        <Button variant="primary" size="lg">
          <IconLayoutDashboard className="mr-2 h-4 w-4" />
          Panele Dön
        </Button>
      </Link>
    </div>
  );
}
