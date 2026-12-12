import type { Metadata } from "next";
import { CalendarDays, Flag, MapPin, Sparkles, Trophy, Users } from "lucide-react";
import CrestSpirit from "@/components/CrestSpirit";
import MembersSection from "@/components/MembersSection";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ScheduleGallery from "@/components/ScheduleGallery";
import SmartImage from "@/components/SmartImage";
import { RecruitCta } from "@/components/Blocks";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { clubProfile, members, schedule, site } from "@/lib/data";
import { external } from "@/lib/utils";

export const metadata: Metadata = {
  title: "部について",
  description: "千葉大学体育会漕艇部の紹介、活動概要、年間スケジュール、部員紹介。",
};

export default function AboutPage() {
  const info = [
    { Icon: Flag, label: "創部", value: `${site.founded}年（2024年に創部100周年）` },
    { Icon: Users, label: "部員数", value: `${clubProfile.members}名` },
    { Icon: Sparkles, label: "主将", value: clubProfile.captain },
    { Icon: CalendarDays, label: "練習日", value: clubProfile.practiceDays },
    {
      Icon: MapPin,
      label: "練習場所",
      value: (
        <>
          {site.boathouse.name}
          <br />
          <span className="text-sm text-nezumi-dark">
            {site.boathouse.postal} {site.boathouse.address}
          </span>
          <br />
          <a href={site.boathouse.mapUrl} {...external} className="text-sm font-medium text-enji underline-offset-4 hover:underline">
            Googleマップで見る
          </a>
        </>
      ),
    },
    { Icon: Trophy, label: "目標", value: clubProfile.goal },
  ];

  return (
    <>
      <PageHero en="ABOUT US" ja="部について" lead="1924年創部。江戸川の水面から、全国の舞台へ。" crumbs={[{ label: "部について" }]} />

      {/* ===== 部紹介 ===== */}
      <section className="py-20 md:py-28">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <SectionHeading en="INTRODUCTION" ja="部紹介" />
            <div className="mt-8 space-y-5 leading-loose text-ink/85">
              {clubProfile.intro.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4">
              <SmartImage
                image={{ src: "/images/events/intercollege/02.jpg", alt: "戸田ボートコースで力漕するダブルスカル" }}
                ratio="4/3"
                className="rounded-2xl"
                compact
              />
              <SmartImage
                image={{ src: "/images/events/ichikawa-cup/09.jpg", alt: "江戸川を漕ぐエイト艇" }}
                ratio="4/3"
                className="rounded-2xl"
                compact
              />
            </div>
          </Reveal>

          <Reveal delay={150} className="lg:col-span-5">
            <div className="rounded-3xl bg-paper p-6 md:p-8 lg:sticky lg:top-28">
              <p className="font-display text-sm tracking-[0.25em] text-enji">CLUB PROFILE</p>
              <dl className="mt-4 divide-y divide-black/5">
                {info.map(({ Icon, label, value }) => (
                  <div key={label} className="flex gap-4 py-4">
                    <dt className="flex w-24 shrink-0 items-start gap-2 text-sm font-bold text-nezumi-dark">
                      <Icon className="mt-1 h-4 w-4 text-enji" aria-hidden />
                      {label}
                    </dt>
                    <dd className="flex-1 leading-relaxed">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ===== 部章の言葉 ===== */}
      <section className="relative overflow-hidden bg-ink py-20 text-white md:py-28">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(ellipse_at_bottom_left,rgba(122,35,50,0.7),transparent_55%)]" aria-hidden />
        <Container className="relative max-w-5xl">
          <Reveal>
            <SectionHeading en="OUR SPIRIT" ja="部章に込められた3つの言葉" tone="dark" align="center" hideLine />
          </Reveal>
          <Reveal delay={100}>
            <CrestSpirit mottos={clubProfile.mottos} />
          </Reveal>
        </Container>
      </section>

      {/* ===== 年間スケジュール ===== */}
      <section className="bg-paper py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              en="ANNUAL SCHEDULE"
              ja="年間スケジュール"
              lead="夏のインカレを最大の目標に、大会・合宿・OB・OGとの交流行事を通して一年を過ごします。各イベントをクリックすると、写真と詳しい説明をご覧いただけます。"
            />
          </Reveal>
          <ScheduleGallery items={schedule} />
        </Container>
      </section>

      {/* ===== 部員紹介 ===== */}
      <section className="py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              en="MEMBERS"
              ja="部員紹介"
              lead={`部員${clubProfile.members}名、学部も学年もさまざまな仲間が集まっています。写真をクリックするとプロフィール詳細をご覧いただけます。`}
            />
          </Reveal>
          <MembersSection members={members} />
          <div className="mt-12 flex justify-center">
            <ButtonLink href="/history" variant="secondary">
              部の歴史を見る
            </ButtonLink>
          </div>
        </Container>
      </section>

      <RecruitCta />
    </>
  );
}
