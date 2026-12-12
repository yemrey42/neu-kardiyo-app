"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { localHref } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

// next/link yerine: iç bağlantılara geçerli dilin önekini ekler.
export default function LocalLink({ href, ...rest }: ComponentProps<typeof Link>) {
  const lang = useLang();
  const h = typeof href === "string" ? localHref(lang, href) : href;
  return <Link href={h} {...rest} />;
}
