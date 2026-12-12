import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="hero-gradient flex min-h-[80svh] items-center justify-center px-4 pt-20 text-center text-white">
      <div>
        <p className="font-display text-8xl font-semibold text-white/20">404</p>
        <h1 className="mt-4 font-serif text-2xl font-bold">ページが見つかりませんでした</h1>
        <p className="mt-3 text-sm text-white/70">お探しのページは移動または削除された可能性があります。</p>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-enji">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          ホームへ戻る
        </Link>
      </div>
    </section>
  );
}
