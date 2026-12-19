"use client";

import { CheckCircle2, ClipboardList, Mail } from "lucide-react";
import FAQAccordion from "@/components/FAQAccordion";
import InstagramIcon from "@/components/InstagramIcon";
import { useLang } from "@/components/LanguageProvider";
import PageHero from "@/components/PageHero";
import RecruitPhotoSwitcher from "@/components/RecruitPhotoSwitcher";
import Reveal from "@/components/Reveal";
import { MailBox } from "@/components/Blocks";
import { Container, SectionHeading } from "@/components/ui";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedSiteData } from "@/lib/localized-data";
import { external } from "@/lib/utils";

export default function RecruitPageClient() {
  const { isEn } = useLang();
  const { clubProfile, faqs, recruitPhotos, recruitPoints, recruitSteps, site, layout } = useLocalizedSiteData();
  const pageHeroes = resolveLayoutConfig(layout, isEn).pageHeroes;

  return (
    <>
      <PageHero
        en="JOIN US"
        ja={isEn ? "Join Us & Visit" : "入部・見学"}
        lead={
          isEn
            ? "Complete beginners welcome! We are recruiting both rowers and managers of all genders and academic years."
            : "未経験者大歓迎！選手・マネージャーともに、男女・学年を問わず新しい仲間を募集しています。"
        }
        crumbs={[{ label: isEn ? "Join Us" : "入部・見学" }]}
        bgImage={pageHeroes.recruit}
      />

      {/* ===== メッセージ ===== */}
      <section id="message" className="scroll-mt-20 py-20 md:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="font-display text-sm tracking-[0.3em] text-enji">MESSAGE FOR FRESHMEN</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-snug md:text-5xl">
              {isEn ? (
                <>
                  Everyone Starts From
                  <br />
                  <span className="relative inline-block">
                    <span className="relative z-10">the Same Line.</span>
                    <span className="absolute inset-x-0 bottom-1 -z-0 h-3 bg-enji-light md:h-4" aria-hidden />
                  </span>
                </>
              ) : (
                <>
                  スタートラインは、
                  <br />
                  <span className="relative inline-block">
                    <span className="relative z-10">みんな同じ。</span>
                    <span className="absolute inset-x-0 bottom-1 -z-0 h-3 bg-enji-light md:h-4" aria-hidden />
                  </span>
                </>
              )}
            </h2>
            <p className="mt-8 leading-loose text-ink/85">
              {isEn
                ? "Most collegiate rowers discover the sport after entering university — prior athletic experience doesn't matter. Come feel the thrill of gliding across the water in sync with your teammates and chasing national competition together."
                : "ボート競技は、多くの選手が大学から始める競技です。高校までの運動経験は関係ありません。仲間と息を合わせて水面を進む爽快感、全国の舞台を目指す熱さを、千葉大学漕艇部で一緒に味わいませんか？"}
            </p>
            <p className="mt-4 leading-loose text-ink/85">
              {isEn
                ? "We are also actively recruiting managers who support the team on and off the water. Drop by for a casual visit or trial rowing session!"
                : "選手を支えるマネージャーも大募集中です。まずは気軽に見学・試乗に来てください！"}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#apply" className="inline-flex items-center justify-center gap-2 rounded-full bg-enji px-8 py-4 font-bold text-white shadow-lg shadow-enji/20 transition-all hover:-translate-y-0.5 hover:bg-enji-dark">
                {isEn ? "See How to Apply" : "申し込み方法を見る"}
              </a>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <RecruitPhotoSwitcher photos={recruitPhotos} />
          </Reveal>
        </Container>
      </section>

      {/* ===== 魅力 ===== */}
      <section id="points" className="scroll-mt-20 bg-paper py-20 md:py-24">
        <Container>
          <Reveal>
            <SectionHeading en="WHY ROWING" ja={isEn ? "Why Join Rowing?" : "漕艇部の魅力"} align="center" />
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recruitPoints.map((p, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="h-full rounded-2xl bg-white p-7 shadow-[0_2px_16px_rgba(31,41,55,0.05)] ring-1 ring-black/5">
                  <span className="font-display text-4xl font-semibold text-enji">0{i + 1}</span>
                  <h3 className="mt-2 text-lg font-bold">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-nezumi-dark">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 grid gap-4 rounded-2xl bg-white p-6 ring-1 ring-black/5 md:grid-cols-3 md:p-8">
            {[
              { label: isEn ? "Practice Days" : "練習日", value: clubProfile.practiceDays },
              {
                label: isEn ? "Location" : "練習場所",
                value: isEn ? `${site.boathouse.name} (Edogawa River)` : `${site.boathouse.name}（江戸川）`,
              },
              {
                label: isEn ? "Members" : "部員数",
                value: isEn ? `${clubProfile.members} members (Rowers & Managers)` : `${clubProfile.members}名（選手・マネージャー）`,
              },
            ].map((x) => (
              <div key={x.label}>
                <p className="text-xs font-bold text-enji">{x.label}</p>
                <p className="mt-1 text-sm font-medium">{x.value}</p>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* ===== 流れ ===== */}
      <section id="flow" className="scroll-mt-20 py-20 md:py-28">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading
              en="FLOW"
              ja={isEn ? "Visit & Trial Flow" : "見学・試乗会の流れ"}
              align="center"
              lead={
                isEn
                  ? "Just visiting to watch or chat with teammates is completely welcome."
                  : "見学だけ、話を聞くだけでも大歓迎です。"
              }
            />
          </Reveal>
          <ol className="relative mt-14 space-y-6">
            <span className="absolute bottom-6 left-7 top-6 w-px bg-gradient-to-b from-enji to-enji/10 md:left-9" aria-hidden />
            {recruitSteps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 80} className="relative flex gap-5 md:gap-8">
                <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-enji font-display text-white shadow-lg shadow-enji/25 md:h-[72px] md:w-[72px]">
                  <span className="text-center leading-none">
                    <span className="block text-[9px] tracking-widest opacity-80">STEP</span>
                    <span className="text-xl md:text-2xl">{i + 1}</span>
                  </span>
                </span>
                <div className="flex-1 rounded-2xl bg-white p-5 shadow-[0_2px_16px_rgba(31,41,55,0.05)] ring-1 ring-black/5 md:p-6">
                  <h3 className="font-bold md:text-lg">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-nezumi-dark">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* ===== 申し込み ===== */}
      <section id="apply" className="scroll-mt-20 bg-ink py-20 text-white md:py-28">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading
              en="HOW TO APPLY"
              ja={isEn ? "How to Sign Up for a Visit" : "見学・体験の申し込み方法"}
              tone="dark"
              align="center"
              lead={
                isEn
                  ? "No form required — simply message us via either option below."
                  : "フォームは不要です。下記いずれかの方法で、お気軽にご連絡ください。"
              }
            />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col rounded-3xl bg-gradient-to-br from-enji to-[#4a0f1a] p-7 ring-1 ring-white/10 md:p-9">
                <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                  {isEn ? "Option 1 · Recommended" : "方法 1 ・ おすすめ"}
                </span>
                <h3 className="mt-4 flex items-center gap-3 text-xl font-bold md:text-2xl">
                  <InstagramIcon className="h-7 w-7" />
                  {isEn ? "Recruit Instagram DM" : "新歓Instagram の DM"}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  {isEn
                    ? "Send a quick DM to our recruitment account. We also regularly post upcoming trial session schedules."
                    : "新歓アカウントにDMを送ってください。体験会の最新情報も随時投稿しています。"}
                </p>
                <p className="mt-4 font-display text-lg tracking-wide">{site.instagram.shinkan.handle}</p>
                <a
                  href={site.instagram.shinkan.url}
                  {...external}
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 font-bold text-enji shadow-xl transition-all hover:-translate-y-0.5"
                >
                  <InstagramIcon className="h-5 w-5" />
                  {isEn ? "Message on Instagram" : "InstagramでDMする"}
                </a>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="flex h-full flex-col rounded-3xl bg-white p-7 text-ink md:p-9">
                <span className="w-fit rounded-full bg-paper px-3 py-1 text-xs font-bold text-nezumi-dark">
                  {isEn ? "Option 2" : "方法 2"}
                </span>
                <h3 className="mt-4 flex items-center gap-3 text-xl font-bold md:text-2xl">
                  <Mail className="h-7 w-7 text-enji" aria-hidden />
                  {isEn ? "Email" : "メール"}
                </h3>
                <div className="mt-4 rounded-xl border border-dashed border-nezumi/40 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <ClipboardList className="h-4 w-4 text-enji" aria-hidden />
                    {isEn ? "Please include in your email:" : "メールに記載していただきたい項目"}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-nezumi-dark">
                    {(isEn
                      ? ["Your name", "Faculty & Department", "Preferred visit / trial date"]
                      : ["氏名", "学部・学科", "見学・体験の希望日"]
                    ).map((x) => (
                      <li key={x} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-enji" aria-hidden />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <MailBox className="mt-4 !p-0 !bg-transparent" />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="scroll-mt-20 bg-paper py-20 md:py-28">
        <Container className="max-w-4xl">
          <Reveal>
            <SectionHeading en="FAQ" ja={isEn ? "Frequently Asked Questions" : "よくある質問"} align="center" />
          </Reveal>
          <Reveal className="mt-12">
            <FAQAccordion items={faqs} />
          </Reveal>
          <p className="mt-8 text-center text-sm text-nezumi-dark">
            {isEn ? (
              <>
                Have another question? Feel free to message us anytime via{" "}
                <a href={site.instagram.shinkan.url} {...external} className="font-bold text-enji underline-offset-4 hover:underline">
                  Recruit Instagram DM
                </a>
                .
              </>
            ) : (
              <>
                その他のご質問も、
                <a href={site.instagram.shinkan.url} {...external} className="font-bold text-enji underline-offset-4 hover:underline">
                  新歓InstagramのDM
                </a>
                からお気軽にどうぞ。
              </>
            )}
          </p>
        </Container>
      </section>
    </>
  );
}
