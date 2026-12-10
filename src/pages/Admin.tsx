import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle,
  EnvelopeSimple,
  LockKey,
  MagnifyingGlass,
  Plus,
  SignOut,
  Trash,
  X,
} from "@phosphor-icons/react";
import { ADMIN_PASSWORD, ADMIN_SESSION_KEY } from "../constants";
import { getNotificationLog, openGmailNotification, sendApplicationNotification } from "../notify";
import { useT } from "../i18n";
import {
  addJob,
  addStory,
  deleteJob,
  deleteStory,
  getApplications,
  getJobs,
  getStories,
  updateStatus,
} from "../store";
import { STATUSES, type Application, type ApplicationStatus, type Job, type Story } from "../types";

const FIELD =
  "w-full rounded-lg border border-[#16232E]/15 bg-white px-3 py-2.5 text-[15px] text-[#16232E] outline-none transition-colors focus:border-[#2B7BB9] focus:ring-2 focus:ring-[#2B7BB9]/25";
const BADGE: Record<ApplicationStatus, string> = {
  registered: "bg-[#EEF5FB] text-[#2B7BB9]",
  under_review: "bg-[#D9A62E]/20 text-[#7a5a0f]",
  documents_pending: "bg-[#C8102E]/10 text-[#C8102E]",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-[#16232E]/10 text-[#16232E]",
};

type Tab = "apps" | "jobs" | "stories";

export default function Admin() {
  const { t, lang } = useT();
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) === "1",
  );
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<Tab>("apps");
  const [query, setQuery] = useState("");
  const [apps, setApps] = useState<Application[]>(() => getApplications());
  const [openId, setOpenId] = useState<string | null>(null);
  const [notifyLog, setNotifyLog] = useState<Record<string, string>>(() => getNotificationLog());
  const [jobs, setJobs] = useState<Job[]>(() => getJobs());
  const [stories, setStories] = useState<Story[]>(() => getStories());

  const [jobDraft, setJobDraft] = useState({
    titleAm: "",
    titleEn: "",
    countryAm: "",
    countryEn: "",
    sector: "domestic",
    salary: "",
    slots: "5",
  });
  const [storyDraft, setStoryDraft] = useState({
    name: "",
    country: "",
    job: "",
    quoteAm: "",
    quoteEn: "",
    photoUrl: "",
  });

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return apps;
    return apps.filter((app) =>
      [app.fullName, app.id, app.passportNo, app.phone]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [apps, query]);

  const openApp = filtered.find((app) => app.id === openId) ?? null;

  if (!authed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#EEF5FB]/50 px-5 py-16 sm:px-8">
        <form
          className="w-full max-w-md rounded-2xl border border-[#16232E]/10 bg-white p-7 shadow-[0_24px_50px_-34px_rgba(22,35,46,0.5)]"
          onSubmit={(event) => {
            event.preventDefault();
            if (password === ADMIN_PASSWORD) {
              sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
              setAuthed(true);
              toast.success(t("admin.login"));
            } else {
              toast.error(t("admin.wrong"));
            }
          }}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16232E] text-white">
            <LockKey size={22} weight="duotone" />
          </span>
          <h1 className="mt-4 text-[26px] font-extrabold text-[#16232E]">
            {t("admin.title")}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#16232E]/70">
            {t("admin.subtitle")}
          </p>
          <label
            htmlFor="admin-password"
            className="mt-6 block text-[15px] font-bold text-[#16232E]"
          >
            {t("admin.password")}
          </label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${FIELD} mt-2`}
            autoComplete="current-password"
            required
          />
          <button
            type="submit"
            className="mt-5 w-full rounded-lg bg-[#C8102E] px-6 py-3 text-[16px] font-bold text-white transition-colors hover:bg-[#a80d26]"
          >
            {t("admin.login")}
          </button>
          <p className="mt-4 rounded-lg bg-[#EEF5FB] px-3 py-2 text-[13px] font-semibold text-[#2B7BB9]">
            {t("admin.hint")}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-[#EEF5FB]/40">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
              {t("nav.admin")}
            </p>
            <h1 className="mt-2 text-[28px] font-extrabold text-[#16232E] sm:text-[36px]">
              {t("admin.title")}
            </h1>
            <p className="mt-2 text-[15px] text-[#16232E]/70">{t("admin.subtitle")}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(ADMIN_SESSION_KEY);
              setAuthed(false);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#16232E]/15 bg-white px-4 py-2.5 text-[14px] font-bold text-[#16232E] transition-colors hover:border-[#C8102E] hover:text-[#C8102E]"
          >
            <SignOut size={16} weight="bold" />
            {t("admin.logout")}
          </button>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {(
            [
              ["apps", t("admin.tabApps"), apps.length],
              ["jobs", t("admin.tabJobs"), jobs.length],
              ["stories", t("admin.tabStories"), stories.length],
            ] as Array<[Tab, string, number]>
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={[
                "rounded-full px-4 py-2 text-[15px] font-bold transition-colors",
                tab === key
                  ? "bg-[#16232E] text-white"
                  : "bg-white text-[#16232E]/70 ring-1 ring-[#16232E]/10 hover:text-[#16232E]",
              ].join(" ")}
            >
              {label} · {count}
            </button>
          ))}
        </div>

        {tab === "apps" ? (
          <section className="mt-6 rounded-2xl border border-[#16232E]/10 bg-white p-5 shadow-[0_1px_2px_rgba(22,35,46,0.06)]">
            <div className="relative">
              <MagnifyingGlass
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#16232E]/40"
              />
              <label htmlFor="admin-search" className="sr-only">
                {t("admin.search")}
              </label>
              <input
                id="admin-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("admin.search")}
                className={`${FIELD} pl-10`}
              />
            </div>

            {filtered.length === 0 ? (
              <p className="mt-6 rounded-lg bg-[#EEF5FB] px-4 py-6 text-center text-[15px] text-[#16232E]/70">
                {t("admin.empty")}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#16232E]/10">
                {filtered.map((app) => (
                  <li key={app.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-bold text-[#16232E]">
                        {app.fullName}
                      </p>
                      <p className="font-latin text-[13px] text-[#16232E]/60">
                        {app.id} · {app.passportNo} · {app.phone}{app.email ? ` · ${app.email}` : ""}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[13px] font-bold ${BADGE[app.status]}`}
                    >
                      {t(`status.${app.status}`)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenId(openId === app.id ? null : app.id)}
                      className="rounded-lg border border-[#16232E]/15 px-3 py-1.5 text-[13px] font-bold text-[#16232E] transition-colors hover:border-[#2B7BB9] hover:text-[#2B7BB9]"
                    >
                      {t("admin.review")}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {openApp ? (
              <div className="mt-5 rounded-xl border border-[#2B7BB9]/25 bg-[#EEF5FB]/60 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[18px] font-extrabold text-[#16232E]">
                    {openApp.fullName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setOpenId(null)}
                    aria-label={t("common.close")}
                    className="rounded-md p-1 text-[#16232E]/50 hover:text-[#C8102E]"
                  >
                    <X size={18} weight="bold" />
                  </button>
                </div>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    [t("apply.country"), openApp.country],
                    [t("apply.jobSector"), openApp.jobSector],
                    [t("apply.address"), openApp.address],
                    [t("apply.education"), openApp.education],
                    [t("apply.experience"), `${openApp.experienceYears} ${t("common.years")}`],
                    [t("apply.english"), openApp.englishLevel],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#2B7BB9]">
                        {label}
                      </dt>
                      <dd className="mt-0.5 text-[15px] text-[#16232E]">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex flex-wrap items-start gap-5">
                  <div>
                    <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#2B7BB9]">
                      {t("admin.photo")}
                    </p>
                    {openApp.photo ? (
                      <img
                        src={openApp.photo}
                        alt={openApp.fullName}
                        width={112}
                        height={128}
                        className="mt-2 h-28 w-24 rounded-lg border border-[#16232E]/15 object-cover"
                      />
                    ) : (
                      <p className="mt-2 text-[14px] text-[#16232E]/60">—</p>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#2B7BB9]">
                      {t("admin.signature")}
                    </p>
                    {openApp.signature ? (
                      <img
                        src={openApp.signature}
                        alt={t("admin.signature")}
                        width={280}
                        height={100}
                        className="mt-2 h-24 w-full max-w-xs rounded-lg border border-[#16232E]/15 bg-white object-contain"
                      />
                    ) : (
                      <p className="mt-2 text-[14px] text-[#16232E]/60">—</p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#2B7BB9]">
                    {t("admin.docs")}
                  </p>
                  {openApp.documents.length === 0 ? (
                    <p className="mt-1 text-[14px] text-[#16232E]/60">
                      {t("admin.noDocs")}
                    </p>
                  ) : (
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {openApp.documents.map((doc, index) => (
                        <li key={`${doc.name}-${index}`} className="flex items-center gap-2">
                          <span className="min-w-0 flex-1 truncate text-[14px] text-[#16232E]">
                            {doc.name}
                          </span>
                          <a
                            href={doc.dataUrl}
                            download={doc.name}
                            className="text-[13px] font-bold text-[#2B7BB9] hover:underline"
                          >
                            {t("common.download")}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="status-select"
                    className="block text-[13px] font-bold uppercase tracking-[0.1em] text-[#2B7BB9]"
                  >
                    {t("admin.changeStatus")}
                  </label>
                  <select
                    id="status-select"
                    value={openApp.status}
                    onChange={(event) => {
                      const next = event.target.value as ApplicationStatus;
                      if (updateStatus(openApp.id, next)) {
                        setApps(getApplications());
                        toast.success(t("admin.statusUpdated"));
                      }
                    }}
                    className={`${FIELD} mt-2 max-w-xs`}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {t(`status.${status}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#16232E]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      void sendApplicationNotification(openApp, lang).then((sent) => {
                        if (sent) {
                          setNotifyLog(getNotificationLog());
                          toast.success(t("admin.notified"));
                        } else {
                          toast.error(t("apply.notifyFailed"));
                        }
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2B7BB9] px-4 py-2 text-[14px] font-bold text-white transition-colors hover:bg-[#1f5f93]"
                  >
                    <EnvelopeSimple size={16} weight="bold" />
                    {t("admin.notifyBtn")}
                  </button>
                  {notifyLog[openApp.id] ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-bold text-emerald-700">
                      <CheckCircle size={14} weight="fill" />
                      {t("admin.notified")} · {new Date(notifyLog[openApp.id]).toLocaleString(lang === "en" ? "en-US" : "am-ET")}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {tab === "jobs" ? (
          <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <form
              className="rounded-2xl border border-[#16232E]/10 bg-white p-5"
              onSubmit={(event) => {
                event.preventDefault();
                const ok = addJob({
                  id: `job-${Date.now()}`,
                  title: { am: jobDraft.titleAm, en: jobDraft.titleEn },
                  country: { am: jobDraft.countryAm, en: jobDraft.countryEn },
                  sector: jobDraft.sector,
                  salary: jobDraft.salary,
                  slots: Number(jobDraft.slots) || 1,
                });
                if (ok) {
                  setJobs(getJobs());
                  toast.success(t("admin.saved"));
                  setJobDraft({
                    titleAm: "",
                    titleEn: "",
                    countryAm: "",
                    countryEn: "",
                    sector: "domestic",
                    salary: "",
                    slots: "5",
                  });
                }
              }}
            >
              <h2 className="text-[18px] font-extrabold text-[#16232E]">
                {t("admin.addJob")}
              </h2>
              <div className="mt-4 grid gap-3">
                {(
                  [
                    ["titleAm", t("admin.jobTitleAm")],
                    ["titleEn", t("admin.jobTitleEn")],
                    ["countryAm", t("admin.jobCountryAm")],
                    ["countryEn", t("admin.jobCountryEn")],
                    ["salary", t("admin.jobSalary")],
                    ["slots", t("admin.jobSlots")],
                  ] as Array<[keyof typeof jobDraft, string]>
                ).map(([key, label]) => (
                  <div key={key}>
                    <label
                      htmlFor={`job-${key}`}
                      className="block text-[13px] font-bold text-[#16232E]"
                    >
                      {label}
                    </label>
                    <input
                      id={`job-${key}`}
                      value={jobDraft[key]}
                      onChange={(event) =>
                        setJobDraft((prev) => ({ ...prev, [key]: event.target.value }))
                      }
                      className={`${FIELD} mt-1`}
                      required
                    />
                  </div>
                ))}
                <div>
                  <label
                    htmlFor="job-sector"
                    className="block text-[13px] font-bold text-[#16232E]"
                  >
                    {t("admin.jobSector")}
                  </label>
                  <select
                    id="job-sector"
                    value={jobDraft.sector}
                    onChange={(event) =>
                      setJobDraft((prev) => ({ ...prev, sector: event.target.value }))
                    }
                    className={`${FIELD} mt-1`}
                  >
                    {["domestic", "hospitality", "construction", "driving", "cleaning", "other"].map(
                      (sector) => (
                        <option key={sector} value={sector}>
                          {sector}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-5 py-2.5 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
              >
                <Plus size={16} weight="bold" />
                {t("admin.addJob")}
              </button>
            </form>

            <ul className="space-y-3">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#16232E]/10 bg-white p-4"
                >
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-[#16232E]">
                      {job.title[lang]}
                    </p>
                    <p className="text-[14px] text-[#16232E]/65">
                      {job.country[lang]} · {job.salary} · {job.slots} {t("home.jobsSlots")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (deleteJob(job.id)) {
                        setJobs(getJobs());
                        toast.success(t("admin.deleted"));
                      }
                    }}
                    aria-label={t("common.delete")}
                    className="rounded-md p-1.5 text-[#16232E]/45 transition-colors hover:bg-[#C8102E]/10 hover:text-[#C8102E]"
                  >
                    <Trash size={16} weight="bold" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {tab === "stories" ? (
          <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <form
              className="rounded-2xl border border-[#16232E]/10 bg-white p-5"
              onSubmit={(event) => {
                event.preventDefault();
                const ok = addStory({
                  id: `story-${Date.now()}`,
                  name: storyDraft.name,
                  country: storyDraft.country,
                  job: storyDraft.job,
                  quote: { am: storyDraft.quoteAm, en: storyDraft.quoteEn },
                  photoUrl: storyDraft.photoUrl,
                });
                if (ok) {
                  setStories(getStories());
                  toast.success(t("admin.saved"));
                  setStoryDraft({
                    name: "",
                    country: "",
                    job: "",
                    quoteAm: "",
                    quoteEn: "",
                    photoUrl: "",
                  });
                }
              }}
            >
              <h2 className="text-[18px] font-extrabold text-[#16232E]">
                {t("admin.addStory")}
              </h2>
              <div className="mt-4 grid gap-3">
                {(
                  [
                    ["name", t("admin.storyName")],
                    ["country", t("admin.storyCountry")],
                    ["job", t("admin.storyJob")],
                    ["photoUrl", t("admin.storyPhotoUrl")],
                    ["quoteAm", t("admin.storyQuoteAm")],
                    ["quoteEn", t("admin.storyQuoteEn")],
                  ] as Array<[keyof typeof storyDraft, string]>
                ).map(([key, label]) => (
                  <div key={key}>
                    <label
                      htmlFor={`story-${key}`}
                      className="block text-[13px] font-bold text-[#16232E]"
                    >
                      {label}
                    </label>
                    <input
                      id={`story-${key}`}
                      value={storyDraft[key]}
                      onChange={(event) =>
                        setStoryDraft((prev) => ({ ...prev, [key]: event.target.value }))
                      }
                      className={`${FIELD} mt-1`}
                      required
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-5 py-2.5 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
              >
                <Plus size={16} weight="bold" />
                {t("admin.addStory")}
              </button>
            </form>

            <ul className="space-y-3">
              {stories.map((story) => (
                <li
                  key={story.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#16232E]/10 bg-white p-4"
                >
                  {story.photoUrl ? (
                    <img
                      src={story.photoUrl}
                      alt={story.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-bold text-[#16232E]">
                      {story.name}
                    </p>
                    <p className="text-[14px] text-[#16232E]/65">
                      {story.job} · {story.country}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (deleteStory(story.id)) {
                        setStories(getStories());
                        toast.success(t("admin.deleted"));
                      }
                    }}
                    aria-label={t("common.delete")}
                    className="rounded-md p-1.5 text-[#16232E]/45 transition-colors hover:bg-[#C8102E]/10 hover:text-[#C8102E]"
                  >
                    <Trash size={16} weight="bold" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}