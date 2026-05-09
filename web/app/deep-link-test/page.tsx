import type { Metadata } from "next";
import { DeepLinkTestClient } from "./deep-link-test-client";

export const metadata: Metadata = {
  title: "Instagram Link Açılmıyor mu? Deep Link Test Et",
  description:
    "Instagram ve TikTok'taki linklerinin neden açılmadığını öğren. Deep link test aracı.",
};

export default function DeepLinkTestPage() {
  return <DeepLinkTestClient />;
}
