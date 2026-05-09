"use client";

import { useEffect } from "react";

interface Props {
  ref_code?: string;
  invite_code?: string;
}

export function SignUpRefCapture({ ref_code, invite_code }: Props) {
  useEffect(() => {
    if (ref_code) {
      localStorage.setItem("tikla_ref", ref_code);
    }
    if (invite_code) {
      localStorage.setItem("tikla_invite", invite_code);
    }
  }, [ref_code, invite_code]);

  return null;
}
