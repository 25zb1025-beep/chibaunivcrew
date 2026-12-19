"use client";

import { CalendarDays, Flag, MapPin, Sparkles, Trophy, Users } from "lucide-react";
import IntroPhotoStrip from "@/components/IntroPhotoStrip";
import { useLang } from "@/components/LanguageProvider";
import MembersSection from "@/components/MembersSection";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ScheduleGallery from "@/components/ScheduleGallery";
import { RecruitCta } from "@/components/Blocks";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedMemberRaceResults, useLocalizedSiteData } from "@/lib/localized-data";
import { cn, external } from "@/lib/utils";

export default function AboutPageClient() {
  const { isEn } = useLang();
  const { clubProfile, members, schedule, site, layout: rawLayout } = useLocalizedSiteData();
  const resolvedLayout = resolveLayoutConfig(rawLayout, isEn);
  const aboutLayout = resolvedLayout.about;
  const memberRaceResults = useLocalizedMemberRaceResults();

  const info = [
    {
      Icon: Flag,
      label: isEn ? "Founded" : "創部",
      value: isEn
        ? `${site.founded} (100th Anniversary in 2024)`
        : `${site.founded}年（2024年に創部100周年）`,
    },
    {
      Icon: Users,
      label: isEn ? "Members" : "部員数",
      value: isEn ? `${clubProfile.members} members` : `${clubProfile.members}名`,
    },
    { Icon: Sparkles, label: isEn ? "Captain" : "主将", value: clubProfile.captain },
    { Icon: CalendarDays, label: isEn ? "Practice" : "練習日", value: clubProfile.practiceDays },
    {
      Icon: MapPin,
      label: isEn ? "Location" : "練習場所",
      value: (
        <>
          {site.boathouse.name}
          <br />
          <span className="text-sm text-nezumi-dark">
            {isEn ? site.boathouse.address : `${site.boathouse.postal} ${site.boathouse.address}`}
          </span>
          <br />
          <a href={site.boathouse.mapUrl} {...external} className="text-sm font-medium text-enji underline-offset-4 hover:underline">
            {isEn ? "View on Google Maps" : "Googleマップで見る"}
          </a>
        </>
      ),
    },
    { Icon: Trophy, label: isEn ? "Goal" : "目標", value: clubProfile.goal },
  ];

  return (
    <>
      <PageHero
        en="ABOUT US"
        ja={isEn ? "About Us" : "部について"}
        lead={
          isEn
            ? "Founded in 1924. From the Edogawa River to the national stage."
            : "1924年創部。江戸川の水面から、全国の舞台へ。"
        }
        crumbs={[{ label: isEn ? "About Us" : "部について" }]}
        bgImage={resolvedLayout.pageHeroes.about}
      />

      {/* ===== 部紹介 ===== */}
      <section id="intro" className="scroll-mt-20 py-20 md:py-28">
        <Container className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal
            className={cn(
              "min-w-0 lg:col-span-7",
              aboutLayout.introLayout === "profile-left" && "lg:order-2",
            )}
          >
            {/* 大きなフェード式スライドショー写真に「INTRODUCTION / 部紹介」を透明背景で重ねる */}
            <IntroPhotoStrip
              photos={aboutLayout.introStripPhotos}
              speed={aboutLayout.introStripSpeed}
              eyebrow="INTRODUCTION"
              heading={isEn ? "Club Introduction" : "部紹介"}
            />

            {/* その下に通常のサイト背景で部紹介の文章を配置 */}
            <div className="mt-8 space-y-5 leading-loose text-ink/85 md:mt-9">
              {clubProfile.intro.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </Reveal>

          <Reveal
            delay={150}
            className={cn(
              "lg:col-span-5",
              aboutLayout.introLayout === "profile-left" && "lg:order-1",
            )}
          >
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

      {/* ===== 年間スケジュール ===== */}
      <section id="schedule" className="scroll-mt-20 bg-paper py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              en="ANNUAL SCHEDULE"
              ja={isEn ? "Annual Schedule" : "年間スケジュール"}
              lead={
                isEn
                  ? "Targeting the summer Intercollegiates, we spend the year rowing through regattas, training camps, and alumni gatherings. Click any event for photos and details."
                  : "夏のインカレを最大の目標に、大会・合宿・OB・OGとの交流行事を通して一年を過ごします。各イベントをクリックすると、写真と詳しい説明をご覧いただけます。"
              }
            />
          </Reveal>
          <ScheduleGallery items={schedule} />
        </Container>
      </section>

      {/* ===== 部員紹介 ===== */}
      <section id="members" className="scroll-mt-20 py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              en="MEMBERS"
              ja={isEn ? "Members" : "部員紹介"}
              lead={
                isEn
                  ? `${clubProfile.members} teammates from diverse faculties and academic years. Click any portrait to view their profile and race results.`
                  : `部員${clubProfile.members}名、学部も学年もさまざまな仲間が集まっています。写真をクリックするとプロフィール詳細や大会実績をご覧いただけます。`
              }
            />
          </Reveal>
          <MembersSection
            members={members}
            memberRaceResults={memberRaceResults}
            columns={aboutLayout.memberColumns}
          />
          <div className="mt-12 flex justify-center">
            <ButtonLink href="/history" variant="secondary">
              {isEn ? "Explore Our History" : "部の歴史を見る"}
            </ButtonLink>
          </div>
        </Container>
      </section>

      <RecruitCta />
    </>
  );
}
