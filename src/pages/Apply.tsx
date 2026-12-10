import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Copy,
  EnvelopeSimple,
  Fingerprint,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
import DocumentUpload from "../components/DocumentUpload";
import PersonalFields, { EMPTY_FORM, type FormState } from "../components/PersonalFields";
import SignaturePad from "../components/SignaturePad";
import { BRAND, NOTIFY_EMAIL } from "../constants";
import { mailtoUrl, openGmailNotification, sendApplicationNotification } from "../notify";
import { useT } from "../i18n";
import { generateApplicationId, saveApplication } from "../store";
import type { Application, EnglishLevel, StoredFile } from "../types";

const STEP_KEYS = ["apply.step1", "apply.step2", "apply.step3", "apply.step4"];

export default function Apply() {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [photo, setPhoto] = useState("");
  const [documents, setDocuments] = useState<StoredFile[]>([]);
  const [signature, setSignature] = useState("");
  const [passkeyId, setPasskeyId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<Application | null>(null);
  const [busy, setBusy] = useState(false);
  const [notifyError, setNotifyError] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState<string | null>(null);
  const [needsActivation, setNeedsActivation] = useState(false);
  const [lastApp, setLastApp] = useState<Application | null>(null);
  const [honey, setHoney] = useState("");

  const update = (key: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = (target: number): boolean => {
    if (target === 0) {
      const missing = [
        form.fullName,
        form.phone,
        form.email,
        form.passportNo,
        form.address,
        form.country,
        form.jobSector,
        form.education,
        form.experienceYears,
        form.englishLevel,
      ].some((value) => String(value).trim() === "");
      if (missing) {
        toast.error(t("apply.requiredError"));
        return false;
      }
      const phoneDigits = form.phone.replace(/\D/g, "");
      if (!/^(\+?251|0)?9\d{8}$/.test(phoneDigits)) {
        toast.error(t("apply.phoneInvalid"));
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        toast.error(t("apply.emailInvalid"));
        return false;
      }
      if (!/^[A-Z]{1,2}\d{6,8}$/i.test(form.passportNo.trim())) {
        toast.error(t("apply.passportInvalid"));
        return false;
      }
    }
    if (target === 1 && !photo) {
      toast.error(t("apply.photoHint"));
      return false;
    }
    if (target === 2 && !signature) {
      toast.error(t("apply.signatureError"));
      return false;
    }
    return true;
  };

  const goNext = () => {
    if (!validate(step)) return;
    setStep((prev) => Math.min(3, prev + 1));
  };

  const createPasskey = async () => {
    try {
      if (!window.PublicKeyCredential) {
        toast.error(t("apply.passkeyUnsupported"));
        return;
      }
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      crypto.getRandomValues(userId);
      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: BRAND[lang], id: window.location.hostname },
          user: {
            id: userId,
            name: form.phone || "applicant",
            displayName: form.fullName || BRAND[lang],
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "preferred",
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;
      if (!credential) {
        toast.error(t("apply.passkeyUnsupported"));
        return;
      }
      setPasskeyId(credential.id);
      toast.success(t("apply.passkeyDone"));
    } catch {
      toast.error(t("apply.passkeyUnsupported"));
    }
  };

  const COOLDOWN_KEY = "aets_last_submit_v1";
  const COOLDOWN_MS = 60_000;

  const doSend = async (app: Application) => {
    return sendApplicationNotification(app, lang);
  };

  const submit = async () => {
    if (honey) return;
    const last = localStorage.getItem(COOLDOWN_KEY);
    if (last && Date.now() - Number(last) < COOLDOWN_MS) {
      toast.error(t("apply.tooFast"));
      return;
    }
    setBusy(true);
    setNotifyError(false);
    try {
      const application: Application = {
        id: generateApplicationId(),
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        passportNo: form.passportNo.trim().toUpperCase(),
        address: form.address.trim(),
        country: form.country,
        jobSector: form.jobSector,
        education: form.education.trim(),
        experienceYears: Number(form.experienceYears) || 0,
        englishLevel: (form.englishLevel || "none") as EnglishLevel,
        photo,
        documents,
        signature,
        passkeyId,
        status: "registered",
        createdAt: new Date().toISOString(),
        statusHistory: [
          { status: "registered", at: new Date().toISOString() },
        ],
      };
      saveApplication(application);
      setLastApp(application);
      const result = await doSend(application);
      if (result.ok) {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
        setNotifyMessage(null);
        setNeedsActivation(false);
        setSubmitted(application);
      } else {
        setNotifyMessage(result.message ?? null);
        setNeedsActivation(Boolean(result.needsActivation));
        toast.error(result.message || t("apply.notifyFailed"));
        setNotifyError(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const retryNotify = async () => {
    if (!lastApp) return;
    setBusy(true);
    const result = await doSend(lastApp);
    if (result.ok) {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      setNotifyError(false);
      setNotifyMessage(null);
      setNeedsActivation(false);
      setSubmitted(lastApp);
    } else {
      setNotifyMessage(result.message ?? null);
      setNeedsActivation(Boolean(result.needsActivation));
      toast.error(result.message || t("apply.notifyFailed"));
    }
    setBusy(false);
  };

  const reset = () => {
    setSubmitted(null);
    setStep(0);
    setForm(EMPTY_FORM);
    setPhoto("");
    setDocuments([]);
    setSignature("");
    setPasskeyId(null);
  };

  const reviewRows: Array<[string, string]> = [
    [t("apply.fullName"), form.fullName],
    [t("apply.phone"), form.phone],
    [t("apply.email"), form.email],
    [t("apply.passportNo"), form.passportNo.toUpperCase()],
    [t("apply.address"), form.address],
    [t("apply.country"), form.country],
    [t("apply.jobSector"), form.jobSector],
    [t("apply.education"), form.education],
    [t("apply.experience"), `${form.experienceYears} ${t("common.years")}`],
    [t("apply.english"), form.englishLevel || "—"],
  ];

  if (submitted) {
    return (
      <div className="bg-[#EEF5FB]/50">
        <div className="mx-auto max-w-2xl px-5 py-16 sm:px-8 lg:py-24">
          <motion.div
            initial={reduce ? undefined : { y: 16 }}
            animate={{ y: 0 }}
            className="rounded-2xl border border-[#16232E]/10 bg-white p-7 text-center shadow-[0_28px_60px_-40px_rgba(22,35,46,0.55)]"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle size={30} weight="fill" />
            </span>
            <h1 className="mt-4 text-[28px] font-extrabold text-[#16232E]">
              {t("apply.successTitle")}
            </h1>
            <p className="mt-2 text-[16px] leading-relaxed text-[#16232E]/70">
              {t("apply.successBody")}
            </p>
            <div className="mt-6 rounded-xl border border-[#D9A62E]/50 bg-[#D9A62E]/10 px-5 py-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#7a5a0f]">
                {t("apply.idLabel")}
              </p>
              <p className="font-latin mt-2 text-[30px] font-extrabold tracking-[0.14em] text-[#16232E] sm:text-[38px]">
                {submitted.id}
              </p>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard
                    .writeText(submitted.id)
                    .then(() => toast.success(t("common.copied")))
                    .catch(() => toast.error(t("common.copy")));
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-bold text-[#16232E] ring-1 ring-[#16232E]/15 transition-colors hover:ring-[#2B7BB9] hover:text-[#2B7BB9]"
              >
                <Copy size={15} weight="bold" />
                {t("common.copy")}
              </button>
            </div>
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-left">
              <p className="flex items-center gap-2 text-[15px] font-bold text-emerald-800">
                <CheckCircle size={18} weight="bold" className="text-emerald-600" />
                {t("apply.autoNotified")}
              </p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#16232E]/70">
                {t("apply.notifyNote")}
              </p>
              <p className="mt-3 text-[13px] font-bold text-[#16232E]/60">{t("apply.notifyManual")}</p>
              <button
                type="button"
                onClick={() => {
                  if (openGmailNotification(submitted, lang)) {
                    toast.success(t("admin.notified"));
                  } else {
                    toast.error(t("apply.notifyBlocked"));
                  }
                }}
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#2B7BB9]/30 px-4 py-2 text-[13px] font-bold text-[#2B7BB9] transition-colors hover:bg-[#2B7BB9]/10"
              >
                <EnvelopeSimple size={15} weight="bold" />
                {t("apply.notifyBtn")}
              </button>
              <a
                href={mailtoUrl(submitted, lang)}
                className="mt-2 ml-3 inline-block text-[13px] font-bold text-[#2B7BB9] hover:underline"
              >
                {t("apply.notifyMailto")}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/status"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
              >
                {t("apply.goStatus")}
                <ArrowRight size={16} weight="bold" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-[#16232E]/15 px-6 py-3 text-[15px] font-bold text-[#16232E] transition-colors hover:border-[#2B7BB9] hover:text-[#2B7BB9]"
              >
                {t("apply.newApp")}
              </button>
            </div>
            <p className="mt-5 text-[13px] text-[#16232E]/60">{t("apply.savedLocally")}</p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#EEF5FB]/50">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
        <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#2B7BB9]">
          {t("apply.stepOf").replace("{n}", String(step + 1))}
        </p>
        <h1 className="mt-2 text-[30px] font-extrabold leading-tight text-[#16232E] sm:text-[40px]">
          {t("apply.title")}
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#16232E]/70">
          {t("apply.subtitle")}
        </p>

        <ol className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEP_KEYS.map((key, index) => (
            <li key={key}>
              <div
                className={[
                  "rounded-xl border px-3 py-2",
                  index === step
                    ? "border-[#C8102E] bg-[#C8102E]/5"
                    : index < step
                      ? "border-[#2B7BB9]/30 bg-white"
                      : "border-[#16232E]/10 bg-white/70",
                ].join(" ")}
              >
                <p className="font-latin text-[13px] font-bold text-[#2B7BB9]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p
                  className={[
                    "text-[14px] font-bold",
                    index === step ? "text-[#C8102E]" : "text-[#16232E]/80",
                  ].join(" ")}
                >
                  {t(key)}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#16232E]/10">
          <motion.div
            className="h-full rounded-full bg-[#C8102E]"
            animate={{ width: `${((step + 1) / 4) * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.4, ease: "easeOut" }}
          />
        </div>

        <form
          className="mt-6 rounded-2xl border border-[#16232E]/10 bg-white p-5 shadow-[0_1px_2px_rgba(22,35,46,0.06)] sm:p-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (step === 3) void submit();
            else goNext();
          }}
        >
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" value={honey} onChange={(e) => setHoney(e.target.value)} aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduce ? undefined : { x: 16 }}
              animate={{ x: 0 }}
              exit={reduce ? undefined : { x: -16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {step === 0 ? <PersonalFields form={form} onChange={update} /> : null}

              {step === 1 ? (
                <DocumentUpload
                  photo={photo}
                  onPhotoChange={setPhoto}
                  documents={documents}
                  onDocumentsChange={setDocuments}
                />
              ) : null}

              {step === 2 ? (
                <div className="space-y-7">
                  <SignaturePad onChange={setSignature} />
                  <div className="rounded-xl border border-[#16232E]/10 bg-[#EEF5FB]/60 p-4">
                    <p className="flex items-center gap-2 text-[15px] font-bold text-[#16232E]">
                      <Fingerprint size={18} weight="bold" className="text-[#2B7BB9]" />
                      {t("apply.passkeyLabel")}
                    </p>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#16232E]/70">
                      {t("apply.passkeyNote")}
                    </p>
                    <button
                      type="button"
                      onClick={() => void createPasskey()}
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#16232E] px-5 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[#2B7BB9]"
                    >
                      <Fingerprint size={16} weight="bold" />
                      {passkeyId ? t("apply.passkeyDone") : t("apply.passkeyCreate")}
                    </button>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#16232E]">
                    {t("apply.reviewTitle")}
                  </h2>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#16232E]/70">
                    {t("apply.reviewBody")}
                  </p>
                  <div className="mt-5 flex flex-col gap-5 sm:flex-row">
                    {photo ? (
                      <img
                        src={photo}
                        alt={t("apply.photoLabel")}
                        width={112}
                        height={128}
                        className="h-32 w-28 shrink-0 rounded-xl border border-[#16232E]/15 object-cover"
                      />
                    ) : null}
                    <dl className="grid flex-1 gap-2">
                      {reviewRows.map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-start justify-between gap-4 border-b border-[#16232E]/10 pb-1.5"
                        >
                          <dt className="text-[14px] font-semibold text-[#16232E]/65">
                            {label}
                          </dt>
                          <dd className="text-right text-[15px] font-bold text-[#16232E]">
                            {value || "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#16232E]/10 p-3">
                      <p className="text-[13px] font-bold text-[#2B7BB9]">
                        {t("apply.docsLabel")}
                      </p>
                      <p className="mt-1 text-[14px] text-[#16232E]">
                        {documents.length} {t("admin.docs")}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#16232E]/10 p-3">
                      {signature ? (
                        <img
                          src={signature}
                          alt={t("apply.signatureLabel")}
                          width={240}
                          height={70}
                          className="h-14 w-full object-contain"
                        />
                      ) : (
                        <p className="text-[14px] text-[#C8102E]">
                          {t("apply.signatureError")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#16232E]/10 pt-5">
            {notifyError ? (
              <div className="w-full mb-4 rounded-xl border border-[#C8102E]/30 bg-[#C8102E]/5 p-4">
                <p className="text-[14px] font-bold text-[#C8102E]">{t("apply.notifyFailed")}</p>
                <p className="mt-1 text-[14px] text-[#16232E]/70">{t("apply.notifyFailedBody")}</p>
                {notifyMessage ? (
                  <p className="mt-2 text-[13px] text-[#16232E]/60">
                    <span className="font-bold text-[#16232E]/70">
                      {t("apply.notifyErrorDetail")}
                    </span>{" "}
                    <span className="font-mono break-words">{notifyMessage}</span>
                  </p>
                ) : null}
                {needsActivation ? (
                  <p className="mt-2 rounded-lg border border-[#2B7BB9]/25 bg-[#2B7BB9]/5 px-3 py-2 text-[13px] text-[#16232E]/80">
                    {t("apply.activationHint").replace(
                      "{email}",
                      NOTIFY_EMAIL,
                    )}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void retryNotify()}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#a80d26] disabled:opacity-60"
                  >
                    <PaperPlaneTilt size={14} weight="bold" />
                    {t("apply.retryBtn")}
                  </button>
                  {lastApp ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (openGmailNotification(lastApp, lang)) {
                            setNotifyError(false);
                            setSubmitted(lastApp);
                          } else {
                            toast.error(t("apply.notifyBlocked"));
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#2B7BB9]/30 px-4 py-2 text-[13px] font-bold text-[#2B7BB9] transition-colors hover:bg-[#2B7BB9]/10"
                      >
                        <EnvelopeSimple size={14} weight="bold" />
                        {t("apply.notifyBtn")}
                      </button>
                      <a
                        href={mailtoUrl(lastApp, lang)}
                        onClick={() => { setNotifyError(false); setSubmitted(lastApp); }}
                        className="inline-flex items-center rounded-full px-3 py-2 text-[13px] font-bold text-[#2B7BB9] hover:underline"
                      >
                        {t("apply.notifyMailto")}
                      </a>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setStep((prev) => Math.max(0, prev - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-2 rounded-full border border-[#16232E]/15 px-5 py-2.5 text-[15px] font-bold text-[#16232E] transition-colors hover:border-[#2B7BB9] hover:text-[#2B7BB9] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={16} weight="bold" />
              {t("common.back")}
            </button>
            {step < 3 ? (
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
              >
                {t("common.next")}
                <ArrowRight size={16} weight="bold" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26] disabled:opacity-60"
              >
                <PaperPlaneTilt size={16} weight="bold" />
                {notifyError ? t("apply.retryBtn") : t("apply.submitBtn")}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}