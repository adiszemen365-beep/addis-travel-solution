import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
  Quotes,
  ShieldCheck,
  Users,
} from "@phosphor-icons/react";
import { BRAND, CONTACT, HERO_IMAGE, POSTER_URL } from "../constants";
import { useT } from "../i18n";
import { getJobs, getStories } from "../store";

const reveal = {
  initial: { y: 26 },
  whileInView: { y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

export default function Home() {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const jobs = useMemo(() => getJobs(), []);
  const stories = useMemo(() => getStories(), []);

  const steps = [
    { n: "01", title: t("home.step1Title"), body: t("home.step1Body") },
    { n: "02", title: t("home.step2Title"), body: t("home.step2Body") },
    { n: "03", title: t("home.step3Title"), body: t("home.step3Body") },
  ];

  return (
    <div>
      {/* HERO */}
      <section
        className="relative flex min-h-[76vh] items-center overflow-hidden bg-[#16232E] bg-cover bg-center lg:min-h-[88vh]"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      >
        <motion.div
          className="absolute inset-0"
          animate={reduce ? undefined : { scale: [1, 1.08] }}
          transition={{ duration: 26, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        >
          <img
            src={HERO_IMAGE}
            alt={
              lang === "am"
                ? "ኢትዮጵያዊ ተጓዥ በዘመናዊ የአውሮፕላን ማረፊያ አዳራሽ"
                : "Ethiopian traveller in a modern airport departure hall"
            }
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[13px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
              <ShieldCheck size={16} weight="fill" className="text-[#D9A62E]" />
              {t("home.heroKicker")}
            </span>
            <h1 className="mt-6 text-[38px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[52px] lg:text-[66px]">
              {t("home.heroTitle")}
            </h1>
            <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/85 sm:text-[19px]">
              {t("home.heroBody")}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-7 py-4 text-[16px] font-bold text-white shadow-[0_18px_40px_-18px_rgba(200,16,46,0.95)] transition-colors hover:bg-[#a80d26]"
              >
                {t("home.ctaApply")}
                <ArrowRight size={18} weight="bold" />
              </Link>
              <Link
                to="/status"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-4 text-[16px] font-bold text-white transition-colors hover:bg-white/15"
              >
                {t("home.ctaStatus")}
              </Link>
              <a
                href="#jobs"
                className="text-[15px] font-semibold text-white/80 underline decoration-[#D9A62E] decoration-2 underline-offset-4 hover:text-white"
              >
                {t("home.jobsTitle")}
              </a>
            </div>

            <dl className="mt-12 grid max-w-2xl grid-cols-1 gap-6 border-t border-white/20 pt-7 sm:grid-cols-3">
              {[
                { label: t("home.statYears"), icon: Clock },
                { label: t("home.statPlaced"), icon: Users },
                { label: t("home.statCountries"), icon: MapPin },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <stat.icon size={20} weight="duotone" className="text-[#D9A62E]" />
                  <dt className="text-[16px] font-bold text-white">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* PRIVATE AGENCY TRUST STRIP */}
      <section className="border-y border-[#16232E]/10 bg-[#EEF5FB]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#C8102E] ring-1 ring-[#C8102E]/20">
              <ShieldCheck size={22} weight="duotone" />
            </span>
            <div>
              <p className="text-[17px] font-extrabold leading-snug text-[#16232E]">
                {t("home.trustTitle")}
              </p>
              <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-[#16232E]/70">
                {t("home.trustBody")}
              </p>
            </div>
          </div>
          <a
            href={CONTACT.phoneHref}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-bold text-[#16232E] ring-1 ring-[#16232E]/10 transition-colors hover:text-[#C8102E]"
          >
            <Phone size={18} weight="fill" className="text-[#C8102E]" />
            <span className="font-latin">{CONTACT.phone}</span>
          </a>
        </div>
      </section>

      {/* JOBS */}
      <section id="jobs" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
              {t("home.jobsKicker")}
            </p>
            <h2 className="mt-3 text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
              {t("home.jobsTitle")}
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#16232E]/70">
              {t("home.jobsBody")}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-[#D9A62E]/60 bg-[#D9A62E]/10 px-4 py-2 text-[13px] font-bold text-[#8a6612]">
            <span className="h-2 w-2 rounded-full bg-[#D9A62E]" />
            {jobs.reduce((sum, job) => sum + job.slots, 0)}{" "}
            {t("home.jobsSlots")}
          </span>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <motion.article
              key={job.id}
              whileHover={reduce ? undefined : { y: -6 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="group flex flex-col rounded-2xl border border-[#16232E]/10 bg-white p-6 shadow-[0_1px_2px_rgba(22,35,46,0.06)] transition-shadow hover:border-[#2B7BB9]/45 hover:shadow-[0_24px_48px_-28px_rgba(22,35,46,0.45)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF5FB] px-3 py-1.5 text-[13px] font-bold text-[#2B7BB9]">
                  <MapPin size={14} weight="fill" />
                  {job.country[lang]}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C8102E]/8 px-3 py-1.5 text-[13px] font-bold text-[#C8102E]">
                  {job.slots} {t("home.jobsSlots")}
                </span>
              </div>
              <h3 className="mt-4 text-[21px] font-extrabold leading-snug text-[#16232E]">
                {job.title[lang]}
              </h3>
              <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
                <div className="flex items-center gap-2 text-[#16232E]/70">
                  <Briefcase size={16} className="text-[#2B7BB9]" />
                  <dt className="sr-only">{t("home.jobsSector")}</dt>
                  <dd>
                    {lang === "am" ? "ደረጃ ሥራ" : "Entry level"} ·{" "}
                    {job.sector === "domestic"
                      ? lang === "am"
                        ? "የቤት ውስጥ"
                        : "Domestic"
                      : job.sector === "hospitality"
                        ? lang === "am"
                          ? "ሆቴል"
                          : "Hospitality"
                        : job.sector === "construction"
                          ? lang === "am"
                            ? "ግንባታ"
                            : "Construction"
                          : lang === "am"
                            ? "አሽከርካሪ"
                            : "Driving"}
                  </dd>
                </div>
                <div className="flex items-center gap-2 text-[#16232E]/70">
                  <dt className="text-[#16232E]/55">{t("home.jobsSalary")}:</dt>
                  <dd className="font-latin font-bold text-[#16232E]">
                    {job.salary}
                  </dd>
                </div>
              </dl>
              <Link
                to="/apply"
                className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-[#C8102E]/25 px-5 py-2.5 text-[15px] font-bold text-[#C8102E] transition-colors group-hover:bg-[#C8102E] group-hover:text-white"
              >
                {t("home.jobsApply")}
                <ArrowRight size={16} weight="bold" />
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section className="border-y border-[#16232E]/10 bg-[#EEF5FB]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
            {t("home.processKicker")}
          </p>
          <h2 className="mt-3 max-w-2xl text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
            {t("home.processTitle")}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.n}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.08 }}
                className="relative rounded-2xl border border-[#16232E]/10 bg-white p-7 shadow-[0_1px_2px_rgba(22,35,46,0.06)]"
              >
                <span className="font-latin text-[38px] font-extrabold leading-none text-[#D9A62E]">
                  {step.n}
                </span>
                <h3 className="mt-4 text-[20px] font-extrabold text-[#16232E]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[16px] leading-relaxed text-[#16232E]/70">
                  {step.body}
                </p>
                {index < steps.length - 1 ? (
                  <span className="absolute -right-3 top-1/2 hidden h-px w-6 bg-[#2B7BB9]/35 md:block" />
                ) : null}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STORIES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
              {t("home.storiesKicker")}
            </p>
            <h2 className="mt-3 text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
              {t("home.storiesTitle")}
            </h2>
          </div>
          <p className="text-[13px] font-semibold text-[#16232E]/55">
            {t("home.storiesNote")}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.map((story) => (
            <motion.figure
              key={story.id}
              whileHover={reduce ? undefined : { y: -6 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl border border-[#16232E]/10 bg-white shadow-[0_1px_2px_rgba(22,35,46,0.06)] hover:border-[#2B7BB9]/45 hover:shadow-[0_24px_48px_-28px_rgba(22,35,46,0.45)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF5FB]">
                <img
                  src={story.photoUrl}
                  alt={story.name}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[13px] font-bold text-[#16232E]">
                  {t("common.illustrative")}
                </span>
              </div>
              <figcaption className="p-6">
                <Quotes size={22} weight="fill" className="text-[#D9A62E]" />
                <blockquote className="mt-3 text-[16px] leading-relaxed text-[#16232E]/85">
                  {story.quote[lang]}
                </blockquote>
                <div className="mt-5 border-t border-[#16232E]/10 pt-4">
                  <p className="text-[16px] font-extrabold text-[#16232E]">
                    {story.name}
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#2B7BB9]">
                    {story.job} · {story.country}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ABOUT + POSTER */}
      <section id="about" className="border-y border-[#16232E]/10 bg-[#EEF5FB]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
              {t("home.aboutKicker")}
            </p>
            <h2 className="mt-3 text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
              {t("home.aboutTitle")}
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#16232E]/75">
              {t("home.aboutBody")}
            </p>
            <ul className="mt-7 space-y-4">
              {[t("home.aboutPoint1"), t("home.aboutPoint2"), t("home.aboutPoint3")].map(
                (point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle
                      size={22}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[#C8102E]"
                    />
                    <span className="text-[16px] leading-relaxed text-[#16232E]/85">
                      {point}
                    </span>
                  </li>
                ),
              )}
            </ul>
            <Link
              to="/apply"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#16232E] px-6 py-3.5 text-[16px] font-bold text-white transition-colors hover:bg-[#0f1a22]"
            >
              {t("home.ctaApply")}
              <ArrowRight size={18} weight="bold" />
            </Link>
          </div>

          <figure className="mx-auto w-full max-w-md rounded-2xl border border-[#D9A62E]/50 bg-white p-3 shadow-[0_30px_60px_-32px_rgba(22,35,46,0.55)]">
            <img
              src={POSTER_URL}
              alt={`${BRAND[lang]} — ${t("home.posterCaption")}`}
              width={900}
              height={1200}
              loading="lazy"
              className="w-full rounded-xl"
            />
            <figcaption className="px-2 pb-1 pt-3 text-[13px] font-semibold text-[#16232E]/60">
              {t("home.posterCaption")}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* CONTACT BAND */}
      <section className="bg-[#16232E]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <h2 className="text-[28px] font-extrabold leading-tight text-white sm:text-[36px]">
              {t("home.contactTitle")}
            </h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/75">
              {t("home.contactBody")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={CONTACT.phoneHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3.5 text-[16px] font-bold text-white transition-colors hover:bg-[#a80d26]"
              >
                <Phone size={18} weight="fill" />
                {t("contact.phone")}
              </a>
              <Link
                to="/status"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-[16px] font-bold text-white transition-colors hover:bg-white/10"
              >
                {t("home.ctaStatus")}
              </Link>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: EnvelopeSimple, label: t("contact.email"), value: CONTACT.email },
              { icon: MapPin, label: t("contact.address"), value: CONTACT.address[lang] },
              { icon: Clock, label: t("contact.hours"), value: CONTACT.hours[lang] },
              { icon: Phone, label: t("contact.phone"), value: CONTACT.phone },
            ].map((item) => (
              <li
                key={item.label}
                className="rounded-xl border border-white/15 bg-white/5 p-4"
              >
                <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-[#D9A62E]">
                  <item.icon size={16} weight="fill" />
                  {item.label}
                </span>
                <span className="mt-2 block text-[15px] font-medium leading-snug text-white/85">
                  {item.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}