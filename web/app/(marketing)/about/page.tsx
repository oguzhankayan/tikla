"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { Button } from "@/components/ui/button";
import { IconArrowRight, IconBolt } from "@tabler/icons-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function AboutPage() {
  const isSignedIn = useMarketingAuth();
  return (
    <>
      {/* Hero — simple, no blur blobs */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.p variants={fadeUp} className="text-sm font-semibold text-brand-600 mb-4">
              Hakkımızda
            </motion.p>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl"
            >
              Türkiye&apos;nin link-in-bio aracını yapıyoruz.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="mt-6 text-lg leading-relaxed text-zinc-600"
            >
              Tıkla, içerik üreticileri için tasarlanmış bir bio link platformu.
              Deep link desteği, Türkçe arayüz ve ₺ fiyatlandırma ile
              Türkiye&apos;deki kullanıcılara özel çözümler sunuyoruz.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Story — genuine, no corporate jargon */}
      <section className="border-t border-zinc-200 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.h2
              variants={fadeUp}
              className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            >
              Nasıl başladı?
            </motion.h2>

            <motion.div
              variants={fadeUp}
              custom={1}
              className="mt-8 space-y-6 text-base leading-relaxed text-zinc-600"
            >
              <p>
                Her şey bir akşam yemeğinde başladı. İçerik üretici arkadaşlarımızın
                &quot;bio&apos;mdaki linki güncelle&quot; derdini dinlerken fark ettik: mevcut
                araçlar ya çok yavaştı, ya da Türkiye&apos;deki içerik üreticilerinin
                ihtiyaçlarını anlamıyordu.
              </p>
              <p>
                Deep link desteği, Türkçe arayüz, Türk Lirası ile fiyatlandırma
                ve yerel ödeme yöntemleri — hepsini bir arada sunan bir platform
                istedik. Sadece link paylaşmak değil, bir deneyim sunmak istedik.
              </p>
              <p>
                Bugün binlerce içerik üreticisi Tıkla kullanıyor. Her gün
                daha iyi olmak için çalışıyoruz — yeni temalar, daha güçlü
                analitikler, daha akıllı özellikler.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* What we believe — prose, not card grid */}
      <section className="border-t border-zinc-200 bg-zinc-50/50 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.h2
              variants={fadeUp}
              className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            >
              Neye inanıyoruz?
            </motion.h2>

            <motion.div
              variants={fadeUp}
              custom={1}
              className="mt-8 space-y-4 text-base leading-relaxed text-zinc-600"
            >
              <p>
                <strong className="text-zinc-900">Hız önemli.</strong>{" "}
                Link sayfanız anında açılmalı. Biz yavaş yüklenen sayfalardan
                nefret ediyoruz — siz de ediyorsunuzdur.
              </p>
              <p>
                <strong className="text-zinc-900">Tasarım önemli.</strong>{" "}
                Profiliniz sizi temsil ediyor. Sıkıcı olmak zorunda değil.
                50&apos;den fazla tema ve tam özelleştirme ile profilinizi
                kendinize ait hissettirin.
              </p>
              <p>
                <strong className="text-zinc-900">Yerellik önemli.</strong>{" "}
                Türkçe arayüz, ₺ fiyatlandırma, yerel ödeme. Kullanıcılarımızın
                çoğu Türkiye&apos;de ve onlar için en iyi deneyimi sunmak
                istiyoruz.
              </p>
              <p>
                <strong className="text-zinc-900">Deep link önemli.</strong>{" "}
                Paylaştığınız YouTube linki tarayıcıda değil, YouTube uygulamasında
                açılmalı. Bu kadar basit, ama fark büyük.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-zinc-200 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.h2
              variants={fadeUp}
              className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            >
              Denemek ister misin?
            </motion.h2>

            <motion.p
              variants={fadeUp}
              custom={1}
              className="mt-4 text-base text-zinc-600"
            >
              Ücretsiz başla, istediğin zaman yükselt.
            </motion.p>

            <motion.div
              variants={fadeUp}
              custom={2}
              className="mt-8 flex items-center justify-center gap-4"
            >
              {isSignedIn ? (
                <Link href="/dashboard/my-tiklam">
                  <Button variant="accent" size="lg">
                    Panele Git <IconArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <SignUpButton mode="modal">
                    <Button variant="accent" size="lg">
                      <IconBolt className="mr-2 h-4 w-4" />
                      Hemen Başla
                    </Button>
                  </SignUpButton>
                  <Link href="/features">
                    <Button variant="secondary" size="lg">
                      Özellikler
                    </Button>
                  </Link>
                </>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
