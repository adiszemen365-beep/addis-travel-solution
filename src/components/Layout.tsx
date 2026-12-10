import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  AirplaneTilt,
  Clock,
  EnvelopeSimple,
  List,
  MapPin,
  Phone,
  X,
} from "@phosphor-icons/react";
import { BRAND, CONTACT } from "../constants";
import { useT } from "../i18n";

const NAV_ITEMS = [
  { to: "/", key: "nav.home" },
  { to: "/apply", key: "nav.apply" },
  { to: "/status", key: "nav.status" },
  { to: "/admin", key: "nav.admin" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#16232E]">
      <header className="sticky top-0 z-50 border-b border-[#16232E]/10 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
          <Link
            to="/"
            className="group flex items-center gap-3"
            onClick={() => setOpen(false)}
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C8102E] shadow-[0_6px_18px_-6px_rgba(200,16,46,0.65)]">
              <AirplaneTilt size={22} weight="fill" className="text-white" />
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-[#D9A62E]" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="max-w-[190px] truncate text-[15px] font-extrabold leading-tight tracking-tight text-[#16232E] sm:max-w-none sm:text-[17px]">
                {BRAND[lang]}
              </span>
              <span className="hidden text-[13px] font-medium leading-tight text-[#2B7BB9] sm:block">
                {lang === "am"
                  ? "የግል የሥራ ስምሪት ኤጀንሲ"
                  : "Private recruitment agency"}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  [
                    "rounded-full px-4 py-2 text-[15px] font-semibold transition-colors",
                    isActive
                      ? "bg-[#EEF5FB] text-[#C8102E]"
                      : "text-[#16232E]/75 hover:bg-[#EEF5FB] hover:text-[#16232E]",
                  ].join(" ")
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-full border border-[#16232E]/15 p-0.5 sm:flex">
              {(["am", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={[
                    "rounded-full px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide transition-colors",
                    lang === code
                      ? "bg-[#16232E] text-white"
                      : "text-[#16232E]/60 hover:text-[#16232E]",
                  ].join(" ")}
                >
                  {code}
                </button>
              ))}
            </div>
            <Link
              to="/apply"
              className="hidden rounded-full bg-[#C8102E] px-5 py-2.5 text-[15px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(200,16,46,0.9)] transition-colors hover:bg-[#a80d26] md:inline-flex"
            >
              {t("home.ctaApply")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-label={open ? t("common.close") : t("nav.home")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#16232E]/15 text-[#16232E] lg:hidden"
            >
              {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="border-t border-[#16232E]/10 bg-white px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    [
                      "rounded-lg px-3 py-3 text-[16px] font-semibold",
                      isActive
                        ? "bg-[#EEF5FB] text-[#C8102E]"
                        : "text-[#16232E]/80 hover:bg-[#EEF5FB]",
                    ].join(" ")
                  }
                >
                  {t(item.key)}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#16232E]/10 pt-4">
              <div className="flex items-center rounded-full border border-[#16232E]/15 p-0.5">
                {(["am", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={lang === code}
                    className={[
                      "rounded-full px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide",
                      lang === code
                        ? "bg-[#16232E] text-white"
                        : "text-[#16232E]/60",
                    ].join(" ")}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <Link
                to="/apply"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[#C8102E] px-5 py-2.5 text-[15px] font-bold text-white"
              >
                {t("home.ctaApply")}
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-20 border-t border-[#16232E]/10 bg-[#EEF5FB]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C8102E]">
                <AirplaneTilt size={20} weight="fill" className="text-white" />
              </span>
              <span className="text-[16px] font-extrabold text-[#16232E]">
                {BRAND[lang]}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-[#16232E]/75">
              {t("footer.note")}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D9A62E]/60 bg-white px-4 py-2 text-[13px] font-semibold text-[#16232E]">
              <span className="h-2 w-2 rounded-full bg-[#D9A62E]" />
              {lang === "am"
                ? "የሥራ ስምሪት ፈቃድ ቁጥር፦ AETS-2013/07"
                : "Recruitment licence: AETS-2013/07"}
            </div>
          </div>

          <div>
            <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
              {t("footer.links")}
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[16px] font-medium text-[#16232E]/80 transition-colors hover:text-[#C8102E]"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#2B7BB9]">
              {t("contact.phone")} / {t("contact.email")}
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-[16px] text-[#16232E]/80">
              <li className="flex items-start gap-2">
                <Phone size={18} className="mt-0.5 shrink-0 text-[#C8102E]" />
                <a href={CONTACT.phoneHref} className="hover:text-[#C8102E]">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <EnvelopeSimple
                  size={18}
                  className="mt-0.5 shrink-0 text-[#C8102E]"
                />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-[#C8102E]">
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#C8102E]" />
                <span>{CONTACT.address[lang]}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock size={18} className="mt-0.5 shrink-0 text-[#C8102E]" />
                <span>{CONTACT.hours[lang]}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#16232E]/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-[13px] text-[#16232E]/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>
              © {new Date().getFullYear()} {BRAND[lang]}. {t("footer.rights")}
            </span>
            <span className="font-latin">
              {lang === "am"
                ? "ሁሉም መረጃ በዚህ መሣሪያ ላይ ብቻ ይቀመጣል"
                : "All data stays on this device"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}