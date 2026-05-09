import Link from "next/link";
import Image from "next/image";
import { IconHome } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export default function ProfileNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <Link href="/" className="mb-12">
        <Image
          src="/logo-full.svg"
          alt="Tıkla"
          width={100}
          height={25}
          className="h-7 w-auto"
          priority
        />
      </Link>

      <h1 className="mb-2 text-7xl font-extrabold tracking-tight text-brand-600 sm:text-8xl">
        404
      </h1>

      <h2 className="mb-3 text-2xl font-bold text-zinc-800 sm:text-3xl">
        Profil Bulunamadı
      </h2>

      <p className="mb-10 max-w-md text-base text-zinc-500 sm:text-lg">
        Bu kullanıcı adı mevcut değil veya profil kaldırılmış olabilir.
      </p>

      <Link href="/">
        <Button variant="primary" size="lg">
          <IconHome className="mr-2 h-4 w-4" />
          Ana Sayfaya Dön
        </Button>
      </Link>
    </div>
  );
}
