import { useT } from "../i18n";
import { COUNTRY_OPTIONS, SECTOR_OPTIONS } from "../constants";
import { ENGLISH_LEVELS, type EnglishLevel } from "../types";

export const INPUT =
  "w-full rounded-lg border border-[#16232E]/15 bg-white px-4 py-3 text-[16px] text-[#16232E] outline-none transition-colors placeholder:text-[#16232E]/35 focus:border-[#2B7BB9] focus:ring-2 focus:ring-[#2B7BB9]/25";
export const LABEL = "block text-[15px] font-bold text-[#16232E]";

export interface FormState {
  fullName: string;
  phone: string;
  email: string;
  passportNo: string;
  address: string;
  country: string;
  jobSector: string;
  education: string;
  experienceYears: string;
  englishLevel: EnglishLevel | "";
}

export const EMPTY_FORM: FormState = {
  fullName: "",
  phone: "",
  email: "",
  passportNo: "",
  address: "",
  country: "",
  jobSector: "",
  education: "",
  experienceYears: "",
  englishLevel: "",
};

const LEVEL_AM: Record<EnglishLevel, string> = {
  none: "አይችልም",
  basic: "መሠረታዊ",
  good: "ጥሩ",
  fluent: "በላይ",
};

const LEVEL_EN: Record<EnglishLevel, string> = {
  none: "None",
  basic: "Basic",
  good: "Good",
  fluent: "Fluent",
};

interface PersonalFieldsProps {
  form: FormState;
  onChange: (key: keyof FormState, value: string) => void;
}

export default function PersonalFields({ form, onChange }: PersonalFieldsProps) {
  const { t, lang } = useT();
  const levels = lang === "am" ? LEVEL_AM : LEVEL_EN;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="fullName">
          {t("apply.fullName")}
        </label>
        <input
          id="fullName"
          className={`${INPUT} mt-2`}
          value={form.fullName}
          onChange={(event) => onChange("fullName", event.target.value)}
          autoComplete="name"
          required
        />
      </div>
      <div>
        <label className={LABEL} htmlFor="phone">
          {t("apply.phone")}
        </label>
        <input
          id="phone"
          type="tel"
          className={`${INPUT} font-latin mt-2`}
          value={form.phone}
          onChange={(event) => onChange("phone", event.target.value)}
          autoComplete="tel"
          placeholder="+251 9__ ___ ___"
          required
        />
      </div>
      <div>
        <label className={LABEL} htmlFor="email">
          {t("apply.email")}
        </label>
        <input
          id="email"
          type="email"
          className={`${INPUT} font-latin mt-2`}
          value={form.email}
          onChange={(event) => onChange("email", event.target.value)}
          autoComplete="email"
          placeholder="name@example.com"
          required
        />
      </div>
      <div>
        <label className={LABEL} htmlFor="passportNo">
          {t("apply.passportNo")}
        </label>
        <input
          id="passportNo"
          className={`${INPUT} font-latin mt-2 uppercase`}
          value={form.passportNo}
          onChange={(event) => onChange("passportNo", event.target.value)}
          placeholder="EP0123456"
          required
        />
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="address">
          {t("apply.address")}
        </label>
        <input
          id="address"
          className={`${INPUT} mt-2`}
          value={form.address}
          onChange={(event) => onChange("address", event.target.value)}
          autoComplete="street-address"
          required
        />
      </div>
      <div>
        <label className={LABEL} htmlFor="country">
          {t("apply.country")}
        </label>
        <select
          id="country"
          className={`${INPUT} mt-2`}
          value={form.country}
          onChange={(event) => onChange("country", event.target.value)}
          required
        >
          <option value="">{t("apply.select")}</option>
          {COUNTRY_OPTIONS.map((option) => (
            <option key={option.en} value={option[lang]}>
              {option[lang]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={LABEL} htmlFor="jobSector">
          {t("apply.jobSector")}
        </label>
        <select
          id="jobSector"
          className={`${INPUT} mt-2`}
          value={form.jobSector}
          onChange={(event) => onChange("jobSector", event.target.value)}
          required
        >
          <option value="">{t("apply.select")}</option>
          {SECTOR_OPTIONS.map((option) => (
            <option key={option.en} value={option[lang]}>
              {option[lang]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={LABEL} htmlFor="education">
          {t("apply.education")}
        </label>
        <input
          id="education"
          className={`${INPUT} mt-2`}
          value={form.education}
          onChange={(event) => onChange("education", event.target.value)}
          placeholder={lang === "am" ? "10ኛ ክፍል" : "Grade 10"}
          required
        />
      </div>
      <div>
        <label className={LABEL} htmlFor="experienceYears">
          {t("apply.experience")}
        </label>
        <input
          id="experienceYears"
          type="number"
          min={0}
          max={40}
          className={`${INPUT} font-latin mt-2`}
          value={form.experienceYears}
          onChange={(event) => onChange("experienceYears", event.target.value)}
          required
        />
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="englishLevel">
          {t("apply.english")}
        </label>
        <select
          id="englishLevel"
          className={`${INPUT} mt-2`}
          value={form.englishLevel}
          onChange={(event) => onChange("englishLevel", event.target.value)}
          required
        >
          <option value="">{t("apply.select")}</option>
          {ENGLISH_LEVELS.map((level) => (
            <option key={level} value={level}>
              {levels[level]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}