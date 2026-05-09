import { SignIn } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left: Branding panel */}
      <div className="hidden lg:flex lg:w-[45%] relative bg-zinc-950 flex-col justify-between p-12 overflow-hidden">
        {/* Background gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-brand-600/8 blur-[120px]" />
        </div>

        <div className="relative z-10">
          <Link href="/">
            <Image
              src="/logo-full.svg"
              alt="Tıkla"
              width={120}
              height={30}
              className="h-8 w-auto brightness-0 invert"
              priority
            />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-bold text-white leading-tight">
            Tekrar hoş geldin.
          </h2>
          <p className="text-zinc-400 text-lg max-w-md">
            Linklerini yönet, analizlerini takip et ve profilini güncelle.
          </p>
        </div>

        <div className="relative z-10 text-xs text-zinc-600">
          tikla.to
        </div>
      </div>

      {/* Right: Sign-in form */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-brand-50/30 to-white px-4 py-12">
        <div className="w-full max-w-md flex flex-col items-center gap-6">
          {/* Mobile logo */}
          <div className="lg:hidden flex flex-col items-center gap-3">
            <Link href="/">
              <Image
                src="/logo-full.svg"
                alt="Tıkla"
                width={120}
                height={30}
                className="h-8 w-auto"
                priority
              />
            </Link>
            <p className="text-sm text-zinc-500">
              Hesabına giriş yap
            </p>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block text-center">
            <h1 className="text-2xl font-bold text-zinc-900">Giriş Yap</h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Hesabına giriş yap ve kaldığın yerden devam et
            </p>
          </div>

          {/* Clerk Sign In */}
          <SignIn
            fallbackRedirectUrl="/dashboard/my-tiklam"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-xl border border-zinc-100 rounded-2xl",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
              },
            }}
          />

          {/* Sign up link */}
          <p className="text-sm text-zinc-500">
            Hesabın yok mu?{" "}
            <Link href="/sign-up" className="text-brand-600 font-medium hover:text-brand-700 transition-colors">
              Ücretsiz oluştur
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
