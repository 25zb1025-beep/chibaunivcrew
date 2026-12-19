"use client";

import { ArrowRight, GraduationCap, HandHeart, MapPin, Mic, Users } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import InstagramIcon from "@/components/InstagramIcon";
import { useLang } from "@/components/LanguageProvider";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { MailBox } from "@/components/Blocks";
import { Container, SectionHeading } from "@/components/ui";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedSiteData } from "@/lib/localized-data";
import { external } from "@/lib/utils";

export default function ContactPageClient() {
  const { isEn } = useLang();
  const { site, layout } = useLocalizedSiteData();
  const pageHeroes = resolveLayoutConfig(layout, isEn).pageHeroes;

  const purposes = [
    {
      Icon: GraduationCap,
      who: isEn ? "Prospective Students & New Members" : "新入生・入部希望の方",
      text: isEn
        ? "For boathouse visits, trial rowing sessions, or questions about joining, DMing our recruitment Instagram is the quickest way. Email is also welcome."
        : "見学・体験の申し込みや入部の相談は、新歓InstagramのDMがおすすめです。メールでも受け付けています。",
      actions: (
        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={site.instagram.shinkan.url} {...external} className="inline-flex items-center justify-center gap-2 rounded-full bg-enji px-5 py-2.5 text-sm font-bold text-white hover:bg-enji-dark">
            <InstagramIcon className="h-4 w-4" />
            {isEn ? "DM on Recruit Instagram" : "新歓InstagramでDM"}
          </a>
          <CopyButton text={site.email} label="メールアドレスをコピー" labelEn="Copy Email" className="!py-2.5 !px-5" />
        </div>
      ),
      featured: true,
    },
    {
      Icon: Users,
      who: isEn ? "Alumni & Parents" : "OB・OG・保護者の方",
      text: isEn
        ? "For event attendance, updates, or alumni inquiries, please contact our official email address."
        : "行事へのご参加、近況のご連絡などは公式メールまでお寄せください。",
    },
    {
      Icon: HandHeart,
      who: isEn ? "Support & Donations" : "ご支援・寄付について",
      text: isEn
        ? "For inquiries regarding the Giving Campaign, the Chiba University Fund, or other club support."
        : "Giving Campaignや千葉大学基金など、ご支援に関するお問い合わせはこちら。",
    },
    {
      Icon: Mic,
      who: isEn ? "Media & General Inquiries" : "取材・その他",
      text: isEn
        ? "For press coverage, university officials, or any other inquiries, please reach out via our official email."
        : "メディア取材、大学関係者の方、その他のお問い合わせは公式メールまでご連絡ください。",
    },
  ];

  return (
    <>
      <PageHero
        en="CONTACT"
        ja={isEn ? "Contact Us" : "お問い合わせ"}
        lead={
          isEn
            ? "Please feel free to reach out through the appropriate channel below."
            : "ご用件に応じて、下記の連絡先までお気軽にお問い合わせください。"
        }
        crumbs={[{ label: isEn ? "Contact" : "お問い合わせ" }]}
        bgImage={pageHeroes.contact}
      />

      <section id="purpose" className="scroll-mt-20 py-20 md:py-24">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading
              en="BY PURPOSE"
              ja={isEn ? "Inquiries by Purpose" : "用途別のお問い合わせ先"}
            />
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {purposes.map((p, i) => (
              <Reveal key={i} delay={(i % 2) * 100} className={p.featured ? "md:col-span-2" : ""}>
                <div className={`flex h-full flex-col gap-4 rounded-2xl p-6 md:p-7 ${p.featured ? "bg-enji-light ring-1 ring-enji/15 md:flex-row md:items-center md:justify-between" : "bg-white shadow-[0_2px_16px_rgba(31,41,55,0.05)] ring-1 ring-black/5"}`}>
                  <div className="flex gap-4">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${p.featured ? "bg-enji text-white" : "bg-paper text-enji"}`}>
                      <p.Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-bold md:text-lg">{p.who}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-nezumi-dark">{p.text}</p>
                    </div>
                  </div>
                  {p.actions ?? (
                    <CopyButton
                      text={site.email}
                      label="メールアドレスをコピー"
                      labelEn="Copy Email"
                      className="mt-auto self-start !px-4 !py-2 !text-xs"
                    />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="email-sns" className="scroll-mt-20 bg-paper py-20 md:py-24">
        <Container className="grid max-w-5xl gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl bg-white p-7 ring-1 ring-black/5 md:p-9">
              <p className="font-display text-sm tracking-[0.25em] text-enji">E-MAIL</p>
              <h2 className="mt-2 font-serif text-2xl font-bold">
                {isEn ? "Official Email" : "公式メールアドレス"}
              </h2>
              <MailBox
                className="mt-6"
                note={
                  isEn
                    ? "* Please allow a few days for a reply during training camps or regattas."
                    : "※ 返信までお時間をいただく場合があります。"
                }
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="flex h-full flex-col rounded-3xl bg-white p-7 ring-1 ring-black/5 md:p-9">
              <p className="font-display text-sm tracking-[0.25em] text-enji">INSTAGRAM</p>
              <h2 className="mt-2 font-serif text-2xl font-bold">
                {isEn ? "Official Instagram" : "公式Instagram"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-nezumi-dark">
                {isEn
                  ? "We share race results, daily practice scenes, and club updates."
                  : "大会結果や日々の活動の様子を発信しています。"}
              </p>
              <div className="mt-6 grid gap-3">
                <a href={site.instagram.main.url} {...external} className="group flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] p-4 text-white transition-transform hover:-translate-y-0.5">
                  <InstagramIcon className="h-8 w-8" />
                  <span>
                    <span className="block text-xs opacity-80">
                      {isEn ? "Official Account (Main)" : "公式アカウント（本アカウント）"}
                    </span>
                    <span className="font-display text-lg tracking-wide">{site.instagram.main.handle}</span>
                  </span>
                  <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </a>
                <a href={site.instagram.shinkan.url} {...external} className="group flex items-center gap-4 rounded-2xl border border-black/10 p-4 transition-colors hover:border-enji">
                  <InstagramIcon className="h-8 w-8 text-enji" />
                  <span>
                    <span className="block text-xs text-nezumi">
                      {isEn ? "Recruitment Account" : "新歓アカウント"}
                    </span>
                    <span className="font-display text-lg tracking-wide">{site.instagram.shinkan.handle}</span>
                  </span>
                  <ArrowRight className="ml-auto h-5 w-5 text-enji transition-transform group-hover:translate-x-1" aria-hidden />
                </a>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section id="access" className="scroll-mt-20 py-20 md:py-24">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading en="ACCESS" ja={isEn ? "Boathouse & Access" : "活動拠点"} />
          </Reveal>
          <Reveal className="mt-10 grid overflow-hidden rounded-3xl bg-white shadow-[0_2px_24px_rgba(31,41,55,0.08)] ring-1 ring-black/5 md:grid-cols-5">
            <div className="p-7 md:col-span-2 md:p-9">
              <p className="flex items-center gap-2 font-bold">
                <MapPin className="h-5 w-5 text-enji" aria-hidden />
                {site.boathouse.name}
              </p>
              <p className="mt-3 leading-relaxed text-nezumi-dark">
                {isEn ? (
                  site.boathouse.address
                ) : (
                  <>
                    {site.boathouse.postal}
                    <br />
                    {site.boathouse.address}
                  </>
                )}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-nezumi-dark">
                {isEn
                  ? "Based at our boathouse along the Edogawa River, we hold regular on-water practices every Saturday and Sunday."
                  : "江戸川沿いの艇庫を拠点に、毎週土・日曜日に練習しています。"}
              </p>
              <a href={site.boathouse.mapUrl} {...external} className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-enji">
                {isEn ? "Open in Google Maps" : "Googleマップで開く"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </a>
            </div>
            <div className="min-h-[280px] bg-paper md:col-span-3">
              <iframe
                title={isEn ? "Map of Chiba University Matsudo Boathouse" : "千葉大学松戸艇庫の地図"}
                src={site.boathouse.mapEmbed}
                className="h-full min-h-[280px] w-full border-0 grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
