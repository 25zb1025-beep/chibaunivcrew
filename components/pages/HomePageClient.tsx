"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  HandHeart,
  Landmark,
  Mail,
  Trophy,
} from "lucide-react";
import CountUp from "@/components/CountUp";
import HeroSlideshow from "@/components/HeroSlideshow";
import HighlightCard from "@/components/HighlightCard";
import { useLang } from "@/components/LanguageProvider";
import NewsCard from "@/components/NewsCard";
import Reveal from "@/components/Reveal";
import SmartImage from "@/components/SmartImage";
import Wave from "@/components/Wave";
import { Marquee, RecruitCta, SnsCards } from "@/components/Blocks";
import { ButtonLink, Container, MoreLink, SectionHeading } from "@/components/ui";
import type { HomeSectionId } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import {
  useLocalizedHeroPool,
  useLocalizedSiteData,
  useLocalizedSortedNews,
} from "@/lib/localized-data";
import { cn, external } from "@/lib/utils";

export default function HomePageClient() {
  const { isEn } = useLang();
  const { site, highlights, support, layout: rawLayout } = useLocalizedSiteData();
  const layout = resolveLayoutConfig(rawLayout, isEn);
  const h = layout.home;
  const latest = useLocalizedSortedNews().slice(0, h.newsCount);
  const heroPool = useLocalizedHeroPool();
  const heroSlides = h.heroRandomize ? heroPool : site.hero.slides.length > 0 ? site.hero.slides : heroPool;

  const isVisible = (id: HomeSectionId) => !h.hiddenSections.includes(id);

  const heroAlignBlock =
    h.heroTextAlign === "center"
      ? "mx-auto text-center"
      : h.heroTextAlign === "right"
        ? "ml-auto text-right"
        : "text-left";
  const heroDividerJustify =
    h.heroTextAlign === "center"
      ? "justify-center"
      : h.heroTextAlign === "right"
        ? "justify-end"
        : "justify-start";
  const heroCtaJustify =
    h.heroTextAlign === "center"
      ? "portrait:sm:justify-center landscape:justify-center"
      : h.heroTextAlign === "right"
        ? "portrait:sm:justify-end landscape:justify-end"
        : "portrait:sm:justify-start landscape:justify-start";

  const fundImageSrc = h.supportFundImage.src || support.image.src || "/images/events/ichikawa-cup/09.jpg";
  const fundImageAlt = h.supportFundImage.alt || support.image.alt;

  const givingCard = (
    <Reveal className="h-full" key="giving">
      <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-enji to-[#4a0f1a] p-8 text-white md:p-10">
        <HandHeart className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-10" aria-hidden />
        <p className="font-display text-sm tracking-[0.25em] text-white/70">THANK YOU</p>
        <h3 className="mt-2 font-serif text-2xl font-bold">{support.giving.title}</h3>
        <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-4">
          <div>
            <p className="text-xs text-white/70">{isEn ? "Support Votes" : "応援投票"}</p>
            <p className="font-display text-6xl font-semibold leading-none md:text-7xl">
              <CountUp to={support.giving.votes} />
              <span className="ml-1 text-xl">{isEn ? " votes" : "票"}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-white/70">{isEn ? "Result" : "結果"}</p>
            <p className="font-serif text-2xl font-bold md:text-3xl">{support.giving.rank}</p>
          </div>
        </div>
        <p className="mt-8 text-sm leading-loose text-white/85">{support.giving.text}</p>
        <div className="mt-auto pt-8">
          <Link href="/news/giving-campaign-2026-thanks" className="group inline-flex items-center gap-2 text-sm font-bold">
            {isEn ? "Read Our Thank-You Message" : "御礼のお知らせを読む"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </article>
    </Reveal>
  );

  const fundCard = (
    <Reveal delay={150} className="h-full" key="fund">
      <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_24px_rgba(31,41,55,0.08)] ring-1 ring-black/5">
        <SmartImage
          image={{ src: fundImageSrc, alt: fundImageAlt }}
          ratio="16/9"
          compact
        />
        <div className="flex flex-1 flex-col p-8 md:p-10">
          <p className="flex items-center gap-2 font-display text-sm tracking-[0.25em] text-enji">
            <Landmark className="h-4 w-4" aria-hidden />
            CHIBA UNIVERSITY FUND
          </p>
          <h3 className="mt-2 font-serif text-2xl font-bold text-ink">
            {support.eight.title}
          </h3>
          <p className="mt-4 text-sm leading-loose text-nezumi-dark">{support.eight.text}</p>
          <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
            <a
              href={support.eight.links[0]?.href ?? "https://kikin.chiba-u.ac.jp/262/260"}
              {...external}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-enji px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-enji-dark"
            >
              {support.eight.links[0]?.label ?? (isEn ? "Donate via Chiba Univ. Fund" : "千葉大学基金から寄付する")}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-nezumi/40 px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-enji hover:text-enji"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {isEn ? "Inquire About Supporting" : "支援について問い合わせ"}
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );

  const renderSection = (id: HomeSectionId) => {
    if (!isVisible(id)) return null;

    switch (id) {
      case "news":
        return (
          <section id="news" className="scroll-mt-16 pb-20 pt-8 md:pb-28 md:pt-14">
            <Container>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <Reveal>
                  <SectionHeading en="NEWS" ja={isEn ? "Latest News" : "最新のお知らせ"} />
                </Reveal>
                <Reveal delay={100}>
                  <MoreLink href="/news">{isEn ? "View All News" : "お知らせ一覧へ"}</MoreLink>
                </Reveal>
              </div>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {latest.map((a, i) => (
                  <Reveal key={a.id} delay={i * 80}>
                    <NewsCard article={a} />
                  </Reveal>
                ))}
              </div>
            </Container>
          </section>
        );

      case "about":
        return (
          <section id="about" className="scroll-mt-20 bg-paper py-20 md:py-28">
            <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal
                className={cn(
                  "relative",
                  h.aboutLayout === "image-right" && "lg:order-2",
                )}
              >
                <SmartImage
                  image={{
                    src: h.aboutImage.src,
                    alt: h.aboutImage.alt,
                  }}
                  ratio="4/3"
                  className="rounded-3xl"
                />
                {h.showAboutBadge && (
                  <div className="absolute -bottom-6 -right-2 hidden rounded-2xl bg-enji p-6 text-white shadow-2xl md:block lg:-right-8">
                    <p className="font-display text-5xl font-semibold leading-none">100+</p>
                    <p className="mt-1 text-xs tracking-widest text-white/80">YEARS SINCE 1924</p>
                  </div>
                )}
              </Reveal>
              <Reveal
                delay={150}
                className={cn(h.aboutLayout === "image-right" && "lg:order-1")}
              >
                <SectionHeading
                  en="ABOUT US"
                  ja={isEn ? "Chiba University Rowing Club" : "千葉大学漕艇部とは"}
                />
                <p className="mt-6 leading-loose text-ink/85">
                  {isEn
                    ? "Founded in 1924, we are one of the oldest varsity athletic clubs at Chiba University. Based at Matsudo Boathouse along the Edogawa River, we train toward our premier summer goal: the All-Japan Intercollegiate Rowing Championships."
                    : "1924年に創部した、千葉大学体育会の中でも長い歴史を持つボート部です。松戸艇庫を拠点に江戸川で練習を重ね、夏のインカレ（全日本大学ローイング選手権大会）を最大の目標に活動しています。"}
                </p>
                <p className="mt-4 leading-loose text-ink/85">
                  {isEn
                    ? "Most collegiate rowers begin the sport at university — even complete beginners can aim for the national stage."
                    : "ボートは多くの選手が大学から始める競技。初心者からでも、全国の舞台を目指せます。"}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/about">{isEn ? "About the Club" : "部について"}</ButtonLink>
                  <ButtonLink href="/history" variant="secondary">
                    {isEn ? "100-Year History" : "100年の歴史"}
                  </ButtonLink>
                </div>
              </Reveal>
            </Container>
          </section>
        );

      case "highlights":
        return (
          <Fragment>
            <section id="highlights" className="relative scroll-mt-20 overflow-hidden bg-ink py-20 text-white md:py-28">
              <div
                className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(ellipse_at_top_right,rgba(122,35,50,0.6),transparent_55%)]"
                aria-hidden
              />
              <Container className="relative">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <Reveal>
                    <SectionHeading
                      en="ACHIEVEMENTS"
                      ja={isEn ? "Major Achievements" : "主な実績"}
                      tone="dark"
                    />
                  </Reveal>
                  <Reveal delay={100}>
                    <Link href="/results" className="group inline-flex items-center gap-2 text-sm font-bold text-white">
                      <Trophy className="h-4 w-4 text-[#f3dc8b]" aria-hidden />
                      <span className="border-b border-white/30 pb-0.5 group-hover:border-white">
                        {isEn ? "View All Results" : "戦績をすべて見る"}
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </Reveal>
                </div>
                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {highlights.slice(0, h.highlightsCount).map((hl, i) => (
                    <Reveal key={`${hl.year}-${hl.rank}-${i}`} delay={i * 80}>
                      <HighlightCard item={hl} dark />
                    </Reveal>
                  ))}
                </div>
              </Container>
            </section>
            <Marquee className="border-y border-black/5 bg-paper text-nezumi/40" />
          </Fragment>
        );

      case "support":
        return (
          <section id="support" className="scroll-mt-20 py-20 md:py-28">
            <Container>
              <Reveal>
                <SectionHeading
                  en="SUPPORT US"
                  ja={isEn ? "Support & Donations" : "応援・ご支援のお願い"}
                  align="center"
                  lead={
                    isEn
                      ? "Our club's activities are made possible through the generous support of our alumni, families, and supporters."
                      : "漕艇部は、OB・OGの皆さまをはじめ、多くの方々のご支援に支えられて活動しています。"
                  }
                />
              </Reveal>
              <div className="mt-14 grid gap-6 lg:grid-cols-2">
                {h.supportLayout === "fund-left" ? (
                  <>
                    {fundCard}
                    {givingCard}
                  </>
                ) : (
                  <>
                    {givingCard}
                    {fundCard}
                  </>
                )}
              </div>
            </Container>
          </section>
        );

      case "sns":
        return (
          <section id="sns" className="scroll-mt-20 bg-paper py-20 md:py-28">
            <Container>
              <Reveal>
                <SectionHeading
                  en="FOLLOW US"
                  ja={isEn ? "Official Social Media" : "公式SNS"}
                  align="center"
                  lead={
                    isEn
                      ? "Follow our Instagram for daily training, regatta results, and recruitment updates."
                      : "日々の練習や大会の様子、新歓情報をInstagramで発信しています。"
                  }
                />
              </Reveal>
              <div className="mx-auto mt-12 max-w-5xl">
                <SnsCards />
              </div>
            </Container>
          </section>
        );

      case "recruitCta":
        return <RecruitCta />;
    }
  };

  return (
    <>
      {/* ===== HERO ===== */}
      <HeroSlideshow
        slides={heroSlides}
        randomize={h.heroRandomize}
        intervalMs={Math.round(h.heroIntervalSec * 1000)}
        displayCount={8}
        className={cn(
          "relative flex flex-col overflow-hidden bg-ink text-white portrait:min-h-0 landscape:min-h-[100svh]",
          h.heroVerticalAlign === "center" ? "landscape:justify-center" : "landscape:justify-end",
        )}
      >
        {/* うっすら重ねる透かし（左：部章／右下：創部100周年記念ロゴ） */}
        {h.showCrestWatermark && (
          <div
            className="pointer-events-none absolute z-[5] select-none portrait:-left-6 portrait:top-[225px] portrait:sm:-left-4 portrait:sm:top-[310px] landscape:-left-10 landscape:bottom-6 sm:landscape:-left-4 lg:landscape:bottom-10 lg:landscape:left-6"
            aria-hidden
          >
            <Image
              src="/images/logo-mono.png"
              alt=""
              width={420}
              height={420}
              priority
              className="invert drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)] portrait:h-36 portrait:w-36 portrait:opacity-[0.12] portrait:sm:h-52 portrait:sm:w-52 landscape:h-56 landscape:w-56 landscape:opacity-[0.12] lg:landscape:h-[360px] lg:landscape:w-[360px]"
            />
          </div>
        )}
        {h.show100thWatermark && (
          <div
            className="pointer-events-none absolute z-[5] select-none portrait:right-2 portrait:top-[290px] portrait:sm:right-4 portrait:sm:top-[385px] landscape:bottom-20 landscape:right-4 md:landscape:bottom-[104px] md:landscape:right-9 lg:landscape:bottom-[108px] lg:landscape:right-10"
            aria-hidden
          >
            <Image
              src="/images/logo-100th.png"
              alt=""
              width={920}
              height={567}
              priority
              className="h-auto invert drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)] portrait:w-[130px] portrait:opacity-[0.17] portrait:sm:w-[180px] landscape:w-[190px] landscape:opacity-[0.16] lg:landscape:w-[270px]"
            />
          </div>
        )}

        {/* テキスト＆CTAエリア（管理画面のレイアウト設定で横・縦位置を自在に変更可能） */}
        <Container className="pointer-events-none relative z-20 w-full portrait:pb-9 portrait:pt-[248px] portrait:sm:pb-14 portrait:sm:pt-[340px] landscape:pb-16 landscape:pt-24 lg:landscape:pb-[88px] lg:landscape:pt-28 [@media(orientation:landscape)_and_(max-height:520px)]:pb-10 [@media(orientation:landscape)_and_(max-height:520px)]:pt-20">
          <div className={cn("max-w-2xl", heroAlignBlock)}>
            <p className="font-display tracking-[0.32em] text-white/95 [text-shadow:0_2px_10px_rgba(0,0,0,0.75)] portrait:text-[9.5px] portrait:sm:text-xs landscape:text-xs md:text-sm">
              OVER A CENTURY OF ROWING
            </p>
            <h1
              className={cn(
                "impact-title font-extrabold leading-[1.08] whitespace-nowrap",
                isEn
                  ? "font-display tracking-[0.06em] portrait:mt-1 portrait:text-[1.95rem] portrait:sm:mt-2 portrait:sm:text-[3rem] landscape:mt-3 landscape:text-[clamp(2.2rem,5.8vw,4.35rem)] [@media(orientation:landscape)_and_(max-height:520px)]:mt-2 [@media(orientation:landscape)_and_(max-height:520px)]:text-[2.1rem]"
                  : "font-impact tracking-[0.12em] portrait:mt-1 portrait:text-[2.05rem] portrait:sm:mt-2 portrait:sm:text-[3.1rem] landscape:mt-4 landscape:text-[clamp(2.35rem,7vw,4.75rem)] [@media(orientation:landscape)_and_(max-height:520px)]:mt-2 [@media(orientation:landscape)_and_(max-height:520px)]:text-[2.4rem]",
              )}
            >
              {site.hero.catchcopy.map((line, lineIdx) => (
                <span key={line} className="block">
                  {[...line].map((char, charIdx) => (
                    <span
                      key={`${lineIdx}-${charIdx}`}
                      className="inline-block animate-[brushStrike_0.55s_cubic-bezier(0.16,1,0.3,1)_both] bg-gradient-to-b from-white via-white to-[#f2ece4] bg-clip-text text-transparent"
                      style={{
                        animationDelay: `${50 + (lineIdx * (isEn ? 5 : 4) + charIdx) * (isEn ? 35 : 85)}ms`,
                      }}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <div
              aria-hidden
              className={cn(
                "flex animate-[fadeIn_0.65s_ease_both] items-center gap-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)] [animation-delay:360ms] portrait:mt-1.5 portrait:sm:mt-2.5 landscape:mt-4 [@media(orientation:landscape)_and_(max-height:520px)]:mt-2.5",
                heroDividerJustify,
              )}
            >
              <span className="h-[2px] w-12 bg-gradient-to-r from-[#d43c57] to-gold sm:w-28" />
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              <span className="h-px w-8 bg-white/60 sm:w-20" />
            </div>
            <p className="animate-[fadeIn_0.7s_ease_both] font-display tracking-[0.14em] text-white/95 [animation-delay:420ms] [text-shadow:0_2px_12px_rgba(0,0,0,0.8)] portrait:mt-1.5 portrait:text-[10.5px] portrait:sm:mt-2.5 portrait:sm:text-sm landscape:mt-5 md:text-lg [@media(orientation:landscape)_and_(max-height:520px)]:mt-3 [@media(orientation:landscape)_and_(max-height:520px)]:text-xs">
              {site.hero.sub}
            </p>
            <div
              className={cn(
                "pointer-events-auto relative z-20 animate-[fadeIn_0.7s_ease_both] [animation-delay:500ms] portrait:mt-3.5 portrait:grid portrait:grid-cols-2 portrait:gap-2.5 portrait:sm:mt-5 portrait:sm:flex portrait:sm:gap-3 landscape:mt-8 landscape:flex landscape:flex-row landscape:gap-3 lg:landscape:mt-10 [@media(orientation:landscape)_and_(max-height:520px)]:mt-5",
                heroCtaJustify,
              )}
            >
              <ButtonLink href="/recruit" size="hero">
                {isEn ? "Visit & Join Us" : "見学・入部について"}
              </ButtonLink>
              <ButtonLink
                href="/about"
                size="hero"
                variant="outlineWhite"
                className="border-white/80 bg-black/30 backdrop-blur-sm"
              >
                {isEn ? "About the Club" : "部について知る"}
              </ButtonLink>
            </div>
          </div>
        </Container>

        {h.showScrollIndicator && (
          <a
            href={`#${h.sectionOrder.find((id) => isVisible(id) && id !== "recruitCta") ?? "news"}`}
            className="absolute bottom-20 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] tracking-[0.3em] text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)] md:landscape:flex [@media(max-height:560px)]:hidden"
            aria-label={isEn ? "Scroll down" : "下へスクロール"}
          >
            SCROLL
            <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden />
          </a>
        )}
        <Wave
          fill="var(--surface-wave-back)"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-9 opacity-60 sm:h-14 md:h-20 [@media(orientation:landscape)_and_(max-height:520px)]:h-8"
          slow
        />
        <Wave
          fill="var(--surface-base)"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-6 sm:h-12 md:h-16 [@media(orientation:landscape)_and_(max-height:520px)]:h-6"
        />
      </HeroSlideshow>

      {/* ===== 管理画面から並び替え・表示ON/OFF可能なセクション群 ===== */}
      {h.sectionOrder.map((id) => (
        <Fragment key={id}>{renderSection(id)}</Fragment>
      ))}
    </>
  );
}
