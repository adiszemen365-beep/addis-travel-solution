import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  DownloadSimple,
  FileText,
  MagnifyingGlass,
  ShieldCheck,
} from "@phosphor-icons/react";
import { DEMO_APPLICATION_ID } from "../constants";
import { useT } from "../i18n";
import { findApplication } from "../store";
import type { Application, ApplicationStatus } from "../types";

const BADGE: Record<ApplicationStatus, string> = {
  registered: "bg-[#EEF5FB] text-[#2B7BB9]",
  under_review: "bg-[#D9A62E]/20 text-[#7a5a0f]",
  documents_pending: "bg-[#C8102E]/10 text-[#C8102E]",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-[#16232E]/10 text-[#16232E]",
};

const formatDate = (iso: string, lang: "am" | "en") => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(lang === "am" ? "am-ET" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function Status() {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Application | null>(null);
  const [searched, setSearched] = useState(false);

  const search = (value: string) => {
    const found = findApplication(value);
    setResult(found ?? null);
    setSearched(true);
  };

  const timeline = result ? [...result.statusHistory].reverse() : [];

  return (
    <div className="bg-[#EEF5FB]/50">
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
        <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
          {t("nav.status")}
        </p>
        <h1 className="mt-3 text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
          {t("status.title")}
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#16232E]/70">
          {t("status.subtitle")}
        </p>

        <form
          className="mt-8 rounded-2xl border border-[#16232E]/10 bg-white p-5 shadow-[0_1px_2px_rgba(22,35,46,0.06)] sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            search(query);
          }}
        >
          <label
            htmlFor="ref"
            className="block text-[15px] font-bold text-[#16232E]"
          >
            {t("status.label")}
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="ref"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("status.placeholder")}
              className="font-latin w-full rounded-lg border border-[#16232E]/15 bg-white px-4 py-3 text-[16px] uppercase tracking-wide text-[#16232E] outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder:text-[#16232E]/35 focus:border-[#2B7BB9] focus:ring-2 focus:ring-[#2B7BB9]/25"
              required
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-6 py-3 text-[16px] font-bold text-white transition-colors hover:bg-[#a80d26]"
            >
              <MagnifyingGlass size={18} weight="bold" />
              {t("status.searchBtn")}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-[13px] text-[#16232E]/60">{t("status.hint")}</p>
            <button
              type="button"
              onClick={() => {
                setQuery(DEMO_APPLICATION_ID);
                search(DEMO_APPLICATION_ID);
              }}
              className="rounded-full border border-[#2B7BB9]/30 px-3 py-1 text-[13px] font-bold text-[#2B7BB9] transition-colors hover:bg-[#2B7BB9] hover:text-white"
            >
              {DEMO_APPLICATION_ID}
            </button>
          </div>
        </form>

        {searched && !result ? (
          <div className="mt-6 rounded-2xl border border-[#C8102E]/25 bg-white p-7 text-center">
            <h2 className="text-[20px] font-extrabold text-[#16232E]">
              {t("status.notFoundTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[16px] leading-relaxed text-[#16232E]/70">
              {t("status.notFoundBody")}
            </p>
            <Link
              to="/apply"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
            >
              {t("home.ctaApply")}
              <ArrowRight size={16} weight="bold" />
            </Link>
          </div>
        ) : null}

        {result ? (
          <motion.div
            initial={{ y: 18 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="mt-6 overflow-hidden rounded-2xl border border-[#16232E]/10 bg-white shadow-[0_20px_45px_-32px_rgba(22,35,46,0.5)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#16232E]/10 bg-[#EEF5FB]/70 p-6">
              <div>
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
                  {t("status.label")}
                </p>
                <p className="font-latin mt-1 text-[20px] font-extrabold tracking-wide text-[#16232E]">
                  {result.id}
                </p>
                <p className="mt-3 text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
                  {t("status.applicant")}
                </p>
                <p className="mt-1 text-[18px] font-bold text-[#16232E]">
                  {result.fullName}
                </p>
                <p className="mt-1 text-[14px] text-[#16232E]/65">
                  {t("status.submitted")}: {formatDate(result.createdAt, lang)}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-bold ${BADGE[result.status]}`}
              >
                <ShieldCheck size={16} weight="fill" />
                {t(`status.${result.status}`)}
              </span>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <dl className="grid gap-3">
                {[
                  [t("apply.country"), result.country],
                  [t("apply.jobSector"), result.jobSector],
                  [t("apply.passportNo"), result.passportNo],
                  [t("apply.phone"), result.phone],
                  [t("apply.education"), result.education],
                  [
                    t("apply.experience"),
                    `${result.experienceYears} ${t("common.years")}`,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-[#16232E]/10 pb-2"
                  >
                    <dt className="text-[14px] font-semibold text-[#16232E]/65">
                      {label}
                    </dt>
                    <dd className="text-right text-[15px] font-bold text-[#16232E]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div>
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
                  {t("status.timeline")}
                </p>
                <ol className="mt-4 space-y-4">
                  {timeline.map((event, index) => (
                    <li key={`${event.status}-${event.at}`} className="relative pl-8">
                      <span
                        className={[
                          "absolute left-0 top-1 flex h-5 w-5 items-center justify-center rounded-full",
                          index === 0
                            ? "bg-[#C8102E] text-white"
                            : "bg-[#EEF5FB] text-[#2B7BB9]",
                        ].join(" ")}
                      >
                        <Clock size={12} weight="bold" />
                      </span>
                      {index < timeline.length - 1 ? (
                        <span className="absolute left-[9px] top-7 h-[calc(100%-4px)] w-0.5 bg-[#2B7BB9]/20" />
                      ) : null}
                      <p
                        className={[
                          "text-[16px] font-bold",
                          index === 0 ? "text-[#C8102E]" : "text-[#16232E]",
                        ].join(" ")}
                      >
                        {t(`status.${event.status}`)}
                      </p>
                      <p className="text-[13px] text-[#16232E]/60">
                        {formatDate(event.at, lang)}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {result.status === "documents_pending" ? (
              <div className="mx-6 mb-6 flex items-start gap-3 rounded-xl border border-[#C8102E]/25 bg-[#C8102E]/5 p-4">
                <FileText size={20} weight="duotone" className="mt-0.5 shrink-0 text-[#C8102E]" />
                <p className="text-[15px] leading-relaxed text-[#16232E]">
                  {t("status.docsNote")}
                </p>
              </div>
            ) : null}

            {result.documents.length > 0 ? (
              <div className="mx-6 mb-6 rounded-xl border border-[#16232E]/10 p-4">
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
                  {t("admin.docs")}
                </p>
                <ul className="mt-2 flex flex-col gap-2">
                  {result.documents.map((doc, index) => (
                    <li key={`${doc.name}-${index}`} className="flex items-center gap-2">
                      <FileText size={16} className="text-[#2B7BB9]" />
                      <span className="min-w-0 flex-1 truncate text-[14px] text-[#16232E]">
                        {doc.name}
                      </span>
                      <a
                        href={doc.dataUrl}
                        download={doc.name}
                        className="inline-flex items-center gap-1 text-[13px] font-bold text-[#2B7BB9] hover:underline"
                      >
                        <DownloadSimple size={14} weight="bold" />
                        {t("common.download")}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="border-t border-[#16232E]/10 px-6 py-4 text-[13px] text-[#16232E]/60">
              {t("status.localNote")}
              {reduce ? null : null}
            </p>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}