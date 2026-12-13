import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { navItems, recruitNav, site } from "@/lib/data";
import { external } from "@/lib/utils";
import CopyButton from "./CopyButton";
import InstagramIcon from "./InstagramIcon";
import ShareBar from "./ShareBar";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="h-1 w-full bg-gradient-to-r from-enji via-[#a8344a] to-enji" />
      <Image
        src="/images/logo-mono.png"
        alt=""
        width={600}
        height={600}
        className="pointer-events-none absolute -right-24 -bottom-24 w-[420px] opacity-[0.04] invert"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Link href="/" className="flex items-center gap-4">
            <Image src="/images/logo.png" alt="千葉大学体育会漕艇部 部章" width={64} height={64} className="h-16 w-16" />
            <div>
              <p className="font-serif text-lg font-bold">{site.name}</p>
              <p className="font-display text-xs tracking-[0.2em] text-white/60">{site.nameEn.toUpperCase()}</p>
            </div>
          </Link>
          <p className="mt-6 flex gap-2 text-sm leading-relaxed text-white/70">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-enji-light" aria-hidden />
            <span>
              {site.boathouse.name}
              <br />
              {site.boathouse.postal} {site.boathouse.address}
            </span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white/90">
              <Mail className="h-4 w-4 text-enji-light" aria-hidden />
              {site.email}
            </span>
            <CopyButton text={site.email} label="アドレスをコピー" variant="light" className="!py-2.5" />
          </div>
        </div>

        <nav className="md:col-span-3" aria-label="フッターナビゲーション">
          <p className="font-display text-xs tracking-[0.25em] text-white/50">MENU</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm md:grid-cols-1">
            {[...navItems, recruitNav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="font-display text-xs tracking-[0.25em] text-white/50">FOLLOW US</p>
          <div className="mt-4 grid gap-3">
            <a href={site.instagram.main.url} {...external} className="group flex items-center gap-3 rounded-xl border border-white/10 p-4 transition-colors hover:border-white/30 hover:bg-white/5">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-white/50">公式アカウント</span>
                {site.instagram.main.handle}
              </span>
            </a>
            <a href={site.instagram.shinkan.url} {...external} className="group flex items-center gap-3 rounded-xl border border-white/10 p-4 transition-colors hover:border-white/30 hover:bg-white/5">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-white/50">新歓アカウント</span>
                {site.instagram.shinkan.handle}
              </span>
            </a>
            <ShareBar variant="footer" className="pt-1" />
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center font-display text-xs tracking-widest text-white/40 md:px-8">
          © {new Date().getFullYear()} CHIBA UNIVERSITY ROWING CLUB — SINCE {site.founded}
        </p>
      </div>
    </footer>
  );
}
