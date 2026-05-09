import { SignUp } from "@clerk/nextjs";
import { SignUpRefCapture } from "./ref-capture";
import Image from "next/image";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ ref?: string; invite?: string }>;
}

export default async function SignUpPage({ searchParams }: Props) {
  const { ref, invite } = await searchParams;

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
            Tüm linklerini<br />
            tek bir yerde topla.
          </h2>
          <p className="text-zinc-400 text-lg max-w-md">
            Bio linkini oluştur, deep linklerle uygulama içi yönlendirme yap,
            detaylı analizlerle büyümeni takip et.
          </p>

        </div>

        <div className="relative z-10 flex items-center gap-8 text-xs text-zinc-600">
          <span>30 saniyede hazır</span>
          <span>Kolay kurulum</span>
          <span>Hemen başla</span>
        </div>
      </div>

      {/* Right: Sign-up form */}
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
              Ücretsiz hesabını oluştur
            </p>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block text-center">
            <h1 className="text-2xl font-bold text-zinc-900">Hesap Oluştur</h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Ücretsiz hesabını oluştur ve hemen başla
            </p>
          </div>

          {/* Clerk Sign Up */}
          <SignUp
            fallbackRedirectUrl="/onboarding"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-xl border border-zinc-100 rounded-2xl",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                phoneInputBox: "hidden",
                formFieldInput__phoneNumber: "hidden",
                formField__phoneNumber: "hidden",
              },
            }}
          />

          {/* Store ref/invite in localStorage for post-signup processing */}
          <SignUpRefCapture ref_code={ref} invite_code={invite} />
        </div>
      </div>
    </div>
  );
}
