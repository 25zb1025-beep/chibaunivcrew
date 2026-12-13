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
    { label: "インカレ 男子シングルスカル", value: "準優勝", unit: "2025", accent: true },
  ];

  return (
    <>
      {/* ===== HERO ===== */}
      <HeroSlideshow
        slides={site.hero.slides}
        className="relative flex flex-col overflow-hidden bg-ink text-white portrait:min-h-0 landscape:min-h-[100svh] landscape:justify-center"
      >
        {/* うっすら重ねる透かし（スマホ縦は写真下部の文字背面に控えめに、横画面は左：部章／右下：1924） */}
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
        <span
          className="pointer-events-none absolute z-[5] select-none font-display font-semibold leading-none portrait:right-3 portrait:top-[305px] portrait:text-[15vw] portrait:text-white/[0.09] portrait:sm:top-[405px] landscape:bottom-14 landscape:right-4 landscape:text-[16vw] landscape:text-white/[0.10] lg:landscape:right-10 lg:landscape:text-[14vw]"
          aria-hidden
        >
          1924
        </span>

        {/* ② テキスト＆CTAエリア（スマホ縦はPC版と同じように写真下部・水面の上へサイズ調整して重ねる） */}
        <Container className="pointer-events-none relative z-20 w-full portrait:pb-5 portrait:pt-[255px] portrait:sm:pb-7 portrait:sm:pt-[345px] landscape:pb-24 landscape:pt-24 lg:landscape:pb-32 lg:landscape:pt-28 [@media(orientation:landscape)_and_(max-height:520px)]:pb-12 [@media(orientation:landscape)_and_(max-height:520px)]:pt-20">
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
            <div className="pointer-events-auto relative z-20 animate-[fadeIn_0.7s_ease_both] [animation-delay:500ms] portrait:mt-3 portrait:grid portrait:grid-cols-2 portrait:gap-2 portrait:sm:mt-5 portrait:sm:inline-flex portrait:sm:gap-3 landscape:mt-8 landscape:flex landscape:flex-row landscape:gap-3 lg:landscape:mt-10 [@media(orientation:landscape)_and_(max-height:520px)]:mt-5">
              <ButtonLink href="/recruit" size="hero">
                見学・入部について
              </ButtonLink>
              <ButtonLink
                href="/about"
                size="hero"
                variant="outlineWhite"
                className="border-white/75 bg-black/20 backdrop-blur-sm"
              >
                部について知る
              </ButtonLink>
            </div>
          </div>

          {/* ③ スマホ縦画面専用：白枠・背景カードなしで写真背景へ直接乗せる4指標（極薄の区切り線のみ） */}
          <div className="pointer-events-auto relative z-20 mt-6 hidden pb-6 portrait:block sm:mt-8 sm:pb-8">
            <div
              className="mx-auto mb-4 h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
              aria-hidden
            />
            <dl className="relative grid grid-cols-2">
              {/* 極薄の十字区切り線（枠や箱は一切使わない） */}
              <span
                className="pointer-events-none absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/18 to-transparent"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                aria-hidden
              />

              {statsItems.map((s) => (
                <div key={s.label} className="px-2 py-3.5 text-center sm:py-5">
                  <dt className="text-[10.5px] font-medium tracking-wider text-white/75 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)] sm:text-xs">
                    {s.label}
                  </dt>
                  <dd className="mt-1 flex items-baseline justify-center gap-1">
                    <span
                      className={`font-display text-[1.9rem] font-semibold leading-none [text-shadow:0_2px_12px_rgba(0,0,0,0.5)] sm:text-4xl ${
                        s.accent ? "text-[#f4dc98]" : "text-white"
                      }`}
                    >
                      {s.value}
                    </span>
                    <span className="text-[10.5px] font-medium text-white/80 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)] sm:text-xs">
                      {s.unit}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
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
        <Wave className="pointer-events-none hidden absolute inset-x-0 bottom-0 z-10 h-10 opacity-35 landscape:block sm:h-14 md:h-20 [@media(orientation:landscape)_and_(max-height:520px)]:h-8" slow />
        <Wave className="pointer-events-none hidden absolute inset-x-0 -bottom-px z-10 h-8 landscape:block sm:h-12 md:h-16 [@media(orientation:landscape)_and_(max-height:520px)]:h-6" />
      </HeroSlideshow>

      {/* ===== STATS（PC・横画面用の白背景バー） ===== */}
      <section id="stats" className="relative hidden bg-white landscape:block">
        <Container>
          <dl className="grid grid-cols-2 gap-y-8 py-12 md:grid-cols-4 md:divide-x md:divide-black/5 md:py-16">
            {statsItems.map((s, i) => (
              <Reveal key={s.label} delay={i * 100} className="text-center">
                <dt className="text-xs text-nezumi md:text-sm">{s.label}</dt>
                <dd className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="font-display text-4xl font-semibold text-enji md:text-5xl">{s.value}</span>
                  <span className="text-xs text-nezumi-dark md:text-sm">{s.unit}</span>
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
