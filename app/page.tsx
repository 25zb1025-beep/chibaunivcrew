import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink, HandHeart, Mail, Ship, Trophy } from "lucide-react";
import CountUp from "@/components/CountUp";
import HeroSlideshow from "@/components/HeroSlideshow";
import HighlightCard from "@/components/HighlightCard";
import NewsCard from "@/components/NewsCard";
import Reveal from "@/components/Reveal";
import SmartImage from "@/components/SmartImage";
import Wave from "@/components/Wave";
import { Marquee, RecruitCta, SnsCards } from "@/components/Blocks";
import { ButtonLink, Container, MoreLink, SectionHeading } from "@/components/ui";
import { clubProfile, getSortedNews, highlights, site, support } from "@/lib/data";
import { external } from "@/lib/utils";

export default function HomePage() {
  const latest = getSortedNews().slice(0, 4);
  const years = new Date().getFullYear() - site.founded;
  const statsItems = [
    { label: "創部", value: <CountUp to={site.founded} format={false} />, unit: "年" },
    { label: "歴史", value: <CountUp to={years} />, unit: "年目" },
    { label: "部員数", value: <CountUp to={clubProfile.members} />, unit: "名" },
    { label: "インカレ 男子シングルスカル", value: "準優勝", unit: "2025" },
  ];

  return (
    <>
      {/* ===== HERO ===== */}
      <HeroSlideshow
        slides={site.hero.slides}
        className="relative flex flex-col overflow-hidden bg-ink text-white portrait:min-h-0 landscape:min-h-[100svh] landscape:justify-center"
      >
        {/* うっすら重ねる透かし（左：部章／右下：創部100周年記念ロゴ） */}
        <div
          className="pointer-events-none absolute z-[5] select-none portrait:-left-6 portrait:top-[225px] portrait:sm:-left-4 portrait:sm:top-[310px] landscape:-left-12 landscape:top-1/2 landscape:-translate-y-1/2 sm:landscape:-left-4 lg:landscape:left-6"
          aria-hidden
        >
          <Image
            src="/images/logo-mono.png"
            alt=""
            width={420}
            height={420}
            priority
            className="invert drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)] portrait:h-36 portrait:w-36 portrait:opacity-[0.12] portrait:sm:h-52 portrait:sm:w-52 landscape:h-56 landscape:w-56 landscape:opacity-[0.12] lg:landscape:h-[380px] lg:landscape:w-[380px]"
          />
        </div>
        <div
          className="pointer-events-none absolute z-[5] select-none portrait:right-2 portrait:top-[290px] portrait:sm:right-4 portrait:sm:top-[385px] landscape:bottom-14 landscape:right-4 lg:landscape:bottom-16 lg:landscape:right-8"
          aria-hidden
        >
          <Image
            src="/images/logo-100th.png"
            alt=""
            width={920}
            height={567}
            priority
            className="h-auto invert drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)] portrait:w-[130px] portrait:opacity-[0.17] portrait:sm:w-[180px] landscape:w-[205px] landscape:opacity-[0.15] lg:landscape:w-[285px]"
          />
        </div>

        {/* ② テキスト＆CTAエリア（スマホ縦はPC版と同じように写真下部・水面の上へサイズ調整して重ね、大きめボタンで波までの空間をしっかり埋める） */}
        <Container className="pointer-events-none relative z-20 w-full portrait:pb-9 portrait:pt-[248px] portrait:sm:pb-14 portrait:sm:pt-[340px] landscape:pb-24 landscape:pt-24 lg:landscape:pb-32 lg:landscape:pt-28 [@media(orientation:landscape)_and_(max-height:520px)]:pb-12 [@media(orientation:landscape)_and_(max-height:520px)]:pt-20">
          <div className="max-w-2xl">
            <p className="font-display tracking-[0.32em] text-white/95 [text-shadow:0_2px_10px_rgba(0,0,0,0.75)] portrait:text-[9.5px] portrait:sm:text-xs landscape:text-xs md:text-sm">
              {years} YEARS OF ROWING
            </p>
            <h1 className="impact-title font-impact font-extrabold leading-[1.08] tracking-[0.12em] whitespace-nowrap portrait:mt-1 portrait:text-[2.05rem] portrait:sm:mt-2 portrait:sm:text-[3.1rem] landscape:mt-4 landscape:text-[clamp(2.35rem,7vw,4.75rem)] [@media(orientation:landscape)_and_(max-height:520px)]:mt-2 [@media(orientation:landscape)_and_(max-height:520px)]:text-[2.4rem]">
              {site.hero.catchcopy.map((line, lineIdx) => (
                <span key={line} className="block">
                  {[...line].map((char, charIdx) => (
                    <span
                      key={`${lineIdx}-${charIdx}`}
                      className="inline-block animate-[brushStrike_0.55s_cubic-bezier(0.16,1,0.3,1)_both] bg-gradient-to-b from-white via-white to-[#f2ece4] bg-clip-text text-transparent"
                      style={{ animationDelay: `${50 + (lineIdx * 4 + charIdx) * 85}ms` }}
                    >
                      {char}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <div
              aria-hidden
              className="flex animate-[fadeIn_0.65s_ease_both] items-center gap-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)] [animation-delay:360ms] portrait:mt-1.5 portrait:sm:mt-2.5 landscape:mt-4 [@media(orientation:landscape)_and_(max-height:520px)]:mt-2.5"
            >
              <span className="h-[2px] w-12 bg-gradient-to-r from-[#d43c57] to-gold sm:w-28" />
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              <span className="h-px w-8 bg-white/60 sm:w-20" />
            </div>
            <p className="animate-[fadeIn_0.7s_ease_both] font-display tracking-[0.14em] text-white/95 [animation-delay:420ms] [text-shadow:0_2px_12px_rgba(0,0,0,0.8)] portrait:mt-1.5 portrait:text-[10.5px] portrait:sm:mt-2.5 portrait:sm:text-sm landscape:mt-5 md:text-lg [@media(orientation:landscape)_and_(max-height:520px)]:mt-3 [@media(orientation:landscape)_and_(max-height:520px)]:text-xs">
              {site.hero.sub}
            </p>
            <div className="pointer-events-auto relative z-20 animate-[fadeIn_0.7s_ease_both] [animation-delay:500ms] portrait:mt-3.5 portrait:grid portrait:grid-cols-2 portrait:gap-2.5 portrait:sm:mt-5 portrait:sm:inline-flex portrait:sm:gap-3 landscape:mt-8 landscape:flex landscape:flex-row landscape:gap-3 lg:landscape:mt-10 [@media(orientation:landscape)_and_(max-height:520px)]:mt-5">
              <ButtonLink href="/recruit" size="hero">
                見学・入部について
              </ButtonLink>
              <ButtonLink
                href="/about"
                size="hero"
                variant="outlineWhite"
                className="border-white/80 bg-black/30 backdrop-blur-sm"
              >
                部について知る
              </ButtonLink>
            </div>
          </div>
        </Container>

        <a
          href="#stats"
          className="absolute bottom-20 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] tracking-[0.3em] text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)] md:landscape:flex [@media(max-height:560px)]:hidden"
          aria-label="下へスクロール"
        >
          SCROLL
          <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden />
        </a>
        <Wave fill="#d9cdb8" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-9 opacity-55 sm:h-14 md:h-20 [@media(orientation:landscape)_and_(max-height:520px)]:h-8" slow />
        <Wave fill="#e6dccb" className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-6 sm:h-12 md:h-16 [@media(orientation:landscape)_and_(max-height:520px)]:h-6" />
      </HeroSlideshow>

      {/* ===== STATS（ベージュの波層が下へ行くほど間隔を狭めながら色差を縮め、下の「最新のお知らせ（#f8f9fa）」へ自然に接続） ===== */}
      <section id="stats" className="relative overflow-hidden bg-[#e6dccb]">
        {/* 第2層（44%〜）：少し明るいベージュ #eee7db */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[44%] flex flex-col md:landscape:top-[46%]"
          aria-hidden
        >
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block h-5 w-full shrink-0 sm:h-7"
          >
            <path
              d="M0 28 C 260 4, 540 48, 840 22 C 1100 0, 1290 36, 1440 18 V48 H0 Z"
              fill="#eee7db"
            />
          </svg>
          <div className="-mt-px flex-1 bg-[#eee7db]" />
        </div>

        {/* 第3層（69%〜・間隔をさらに狭める）：淡いクリームベージュ #f4f1ea */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[69%] flex flex-col md:landscape:top-[70%]"
          aria-hidden
        >
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block h-4 w-full shrink-0 sm:h-6"
          >
            <path
              d="M0 20 C 310 44, 610 6, 940 28 C 1160 42, 1330 16, 1440 24 V48 H0 Z"
              fill="#f4f1ea"
            />
          </svg>
          <div className="-mt-px flex-1 bg-[#f4f1ea]" />
        </div>

        {/* 第4層（84%〜・さらに狭い間隔で #f8f9fa に近づける）：極淡アイボリー #f7f6f4 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[84%] flex flex-col md:landscape:top-[84%]"
          aria-hidden
        >
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block h-3.5 w-full shrink-0 sm:h-5"
          >
            <path
              d="M0 26 C 280 8, 600 42, 920 20 C 1160 4, 1320 34, 1440 20 V48 H0 Z"
              fill="#f7f6f4"
            />
          </svg>
          <div className="-mt-px flex-1 bg-[#f7f6f4]" />
        </div>

        {/* 最終波（最下部・最短間隔で最新のお知らせ #f8f9fa へ完全接続） */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-px" aria-hidden>
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block h-3 w-full sm:h-4"
          >
            <path
              d="M0 18 C 320 40, 660 8, 980 28 C 1200 40, 1350 22, 1440 16 V48 H0 Z"
              fill="#f8f9fa"
            />
          </svg>
        </div>

        <Container className="relative z-10">
          <dl className="grid grid-cols-2 gap-y-6 portrait:pb-12 portrait:pt-5 portrait:sm:pb-16 portrait:sm:pt-8 landscape:gap-y-8 landscape:py-12 md:landscape:grid-cols-4 md:landscape:divide-x md:landscape:divide-enji/10 md:landscape:py-16">
            {statsItems.map((s, i) => (
              <Reveal key={s.label} delay={i * 100} className="text-center">
                <dt className="text-xs font-medium text-nezumi-dark md:text-sm">{s.label}</dt>
                <dd className="mt-1.5 flex items-baseline justify-center gap-1 landscape:mt-2">
                  <span className="font-display text-[2.15rem] font-semibold leading-none text-enji sm:text-4xl md:text-5xl">
                    {s.value}
                  </span>
                  <span className="text-xs font-medium text-nezumi-dark md:text-sm">{s.unit}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* ===== NEWS ===== */}
      <section className="bg-paper py-20 portrait:pt-10 md:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading en="NEWS" ja="最新のお知らせ" />
            </Reveal>
            <Reveal delay={100}>
              <MoreLink href="/news">お知らせ一覧へ</MoreLink>
            </Reveal>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((a, i) => (
              <Reveal key={a.id} delay={i * 100}>
                <NewsCard article={a} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ===== HIGHLIGHTS ===== */}
      <section className="relative overflow-hidden bg-ink py-20 text-white md:py-28">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(ellipse_at_top_right,rgba(122,35,50,0.6),transparent_55%)]" aria-hidden />
        <Container className="relative">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading en="ACHIEVEMENTS" ja="主な実績" tone="dark" lead="初心者から始めた選手たちが、全国の舞台で結果を残しています。" />
            </Reveal>
            <Reveal delay={100}>
              <Link href="/results" className="group inline-flex items-center gap-2 text-sm font-bold text-white">
                <Trophy className="h-4 w-4 text-[#f3dc8b]" aria-hidden />
                <span className="border-b border-white/30 pb-0.5 group-hover:border-white">戦績をすべて見る</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.slice(0, 6).map((h, i) => (
              <Reveal key={`${h.year}-${h.competition}-${h.event}`} delay={i * 80}>
                <HighlightCard item={h} dark />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ===== ABOUT ===== */}
      <section className="py-20 md:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <SmartImage
              image={{ src: "/images/events/intercollege/04.jpg", alt: "インカレ会場で笑顔を見せる千葉大学体育会漕艇部の部員たち" }}
              ratio="4/3"
              className="rounded-3xl"
            />
            <div className="absolute -bottom-6 -right-2 hidden rounded-2xl bg-enji p-6 text-white shadow-2xl md:block lg:-right-8">
              <p className="font-display text-5xl font-semibold leading-none">{years}</p>
              <p className="mt-1 text-xs tracking-widest text-white/80">YEARS SINCE 1924</p>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <SectionHeading en="ABOUT US" ja="千葉大学漕艇部とは" />
            <p className="mt-6 leading-loose text-ink/85">
              1924年に創部した、千葉大学体育会の中でも長い歴史を持つボート部です。松戸艇庫を拠点に江戸川で練習を重ね、夏のインカレ（全日本大学ローイング選手権大会）を最大の目標に活動しています。
            </p>
            <p className="mt-4 leading-loose text-ink/85">ボートは多くの選手が大学から始める競技。初心者からでも、全国の舞台を目指せます。</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/about">部について</ButtonLink>
              <ButtonLink href="/history" variant="secondary">
                100年の歴史
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      <Marquee className="border-y border-black/5 bg-paper text-nezumi/40" />

      {/* ===== SUPPORT ===== */}
      <section className="py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              en="SUPPORT US"
              ja="応援・ご支援のお願い"
              align="center"
              lead="漕艇部は、OB・OGの皆さまをはじめ、多くの方々のご支援に支えられて活動しています。"
            />
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <Reveal className="h-full">
              <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-enji to-[#4a0f1a] p-8 text-white md:p-10">
                <HandHeart className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-10" aria-hidden />
                <p className="font-display text-sm tracking-[0.25em] text-white/70">THANK YOU</p>
                <h3 className="mt-2 font-serif text-2xl font-bold">{support.giving.title}</h3>
                <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-4">
                  <div>
                    <p className="text-xs text-white/70">応援投票</p>
                    <p className="font-display text-6xl font-semibold leading-none md:text-7xl">
                      <CountUp to={support.giving.votes} />
                      <span className="ml-1 text-xl">票</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/70">結果</p>
                    <p className="font-serif text-2xl font-bold md:text-3xl">{support.giving.rank}</p>
                  </div>
                </div>
                <p className="mt-8 text-sm leading-loose text-white/85">{support.giving.text}</p>
                <div className="mt-auto pt-8">
                  <Link href="/news/giving-campaign-2026-thanks" className="group inline-flex items-center gap-2 text-sm font-bold">
                    御礼のお知らせを読む
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </div>
              </article>
            </Reveal>

            <Reveal delay={150} className="h-full">
              <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_24px_rgba(31,41,55,0.08)] ring-1 ring-black/5">
                <SmartImage
                  image={{ src: "/images/events/ichikawa-cup/09.jpg", alt: "江戸川の水面を漕ぐエイト艇" }}
                  ratio="16/9"
                  compact
                />
                <div className="flex flex-1 flex-col p-8 md:p-10">
                  <p className="flex items-center gap-2 font-display text-sm tracking-[0.25em] text-enji">
                    <Ship className="h-4 w-4" aria-hidden />
                    PROJECT 2026
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-bold">
                    約<span className="font-display text-4xl text-enji">{support.eight.years}</span>年ぶりの
                    <br className="sm:hidden" />
                    単独エイト復活へ
                  </h3>
                  <p className="mt-4 text-sm leading-loose text-nezumi-dark">{support.eight.text}</p>
                  <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                    <a href={support.eight.links[0].href} {...external} className="inline-flex items-center justify-center gap-2 rounded-full bg-enji px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-enji-dark">
                      {support.eight.links[0].label}
                      <ExternalLink className="h-4 w-4" aria-hidden />
                    </a>
                    <Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-nezumi/40 px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-enji hover:text-enji">
                      <Mail className="h-4 w-4" aria-hidden />
                      支援について問い合わせ
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ===== SNS ===== */}
      <section className="bg-paper py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading en="FOLLOW US" ja="公式SNS" align="center" lead="日々の練習や大会の様子、新歓情報をInstagramで発信しています。" />
          </Reveal>
          <div className="mx-auto mt-12 max-w-5xl">
            <SnsCards />
          </div>
        </Container>
      </section>

      <RecruitCta />
    </>
  );
}
