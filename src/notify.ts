import { NOTIFY_EMAIL } from "./constants";
import type { Application, Lang } from "./types";

const NOTIFY_LOG_KEY = "aets_notify_log_v1";

type NotifyLog = Record<string, string>;

function readLog(): NotifyLog {
  try {
    const raw = localStorage.getItem(NOTIFY_LOG_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as NotifyLog;
    }
    return {};
  } catch {
    return {};
  }
}

function writeLog(log: NotifyLog): void {
  try {
    localStorage.setItem(NOTIFY_LOG_KEY, JSON.stringify(log));
  } catch {
    /* storage full or unavailable — ignore, notification still opens */
  }
}

export function logNotification(id: string): void {
  const log = readLog();
  log[id] = new Date().toISOString();
  writeLog(log);
}

export function getNotificationLog(): NotifyLog {
  return readLog();
}

function maskPassport(pass: string): string {
  if (pass.length <= 4) return pass;
  return pass.slice(0, 2) + "••••" + pass.slice(-2);
}

export function buildNotification(
  app: Application,
  lang: Lang,
): { subject: string; body: string } {
  const subject = `New application / አዲስ ምመልከቻ: ${app.id} — ${app.fullName}`;

  const yes = lang === "en" ? "Yes" : "አምል";
  const no = lang === "en" ? "No" : "ከምል";

  const lines: string[] = [
    `ID: ${app.id}`,
    `Full name / የሠሊም ሰምር: ${app.fullName}`,
    `Phone / ይምህን: ${app.phone}`,
    `Email / ኢሜይል: ${app.email || "—"}`,
    `Passport no (masked) / ምስትግሌም: ${maskPassport(app.passportNo)}`,
    `Address / ሐውየባ: ${app.address}`,
    `Destination country / ይምላክም አረቢያ: ${app.country}`,
    `Job sector / ሥራ ኩምካ: ${app.jobSector}`,
    `Education / ምስዮናት: ${app.education}`,
    `Experience / ምድኃለዋታ: ${app.experienceYears} ${lang === "en" ? "years" : "ምያቢት"}`,
    `English level / በአማኝ ይምቀመጣል: ${app.englishLevel}`,
    `Documents / ሰነዶች አይሩለዋታ: ${app.documents.length}`,
    `Signature / ፊርማ: ${app.signature ? yes : no}`,
    `Passkey / ምከታተያ: ${app.passkeyId ? yes : no}`,
    `Submitted / ምመልከቻ አስገባ ምትጋ: ${new Date(app.createdAt).toLocaleString(lang === "en" ? "en-US" : "am-ET")}`,
    "",
    lang === "en"
      ? "Note: Uploaded documents remain on the applicant's device. Review via admin dashboard."
      : "ከሳት ሰነዶቹ የማመልከትን አይህምሀ አይህድ ይምላክ ተመደርኛ። ይአስተዳዳሪ ክፍል ይመልከት።",
  ];

  return { subject, body: lines.join("\n") };
}

export function gmailComposeUrl(app: Application, lang: Lang): string {
  const { subject, body } = buildNotification(app, lang);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    NOTIFY_EMAIL,
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function mailtoUrl(app: Application, lang: Lang): string {
  const { subject, body } = buildNotification(app, lang);
  return `mailto:${NOTIFY_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

export function openGmailNotification(app: Application, lang: Lang): boolean {
  const win = window.open(
    gmailComposeUrl(app, lang),
    "_blank",
    "noopener,noreferrer",
  );
  const opened = Boolean(win);
  if (opened) logNotification(app.id);
  return opened;
}

export async function sendApplicationNotification(
  app: Application,
  lang: Lang,
): Promise<boolean> {
  try {
    const payload: Record<string, string> = {
      _subject: `New application / አዲስ ምመልከቻ: ${app.id} — ${app.fullName}`,
      _template: "table",
      _captcha: "false",
      _honey: "",
      "Application ID": app.id,
      "Full name": app.fullName,
      Phone: app.phone,
      Email: app.email || "—",
      "Job category": app.jobSector,
      "Destination country": app.country,
      "Submitted at": new Date(app.createdAt).toLocaleString(
        lang === "en" ? "en-US" : "am-ET",
      ),
      "Passport (masked)": maskPassport(app.passportNo),
      Education: app.education,
      "Experience (years)": String(app.experienceYears),
      "English level": app.englishLevel,
      "Documents uploaded": String(app.documents.length),
      Signature: app.signature ? "Yes" : "No",
      Passkey: app.passkeyId ? "Yes" : "No",
      Note:
        lang === "en"
          ? "Documents remain on the applicant's device. Review via admin dashboard."
          : "ከሳት ሰነዶቹ የማመልከትን አይህምሀ አይህድ ይምላክ ተመደርኛ።",
    };

    const response = await fetch(
      `https://formsubmit.co/ajax/${NOTIFY_EMAIL}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      },
    );

    if (!response.ok) return false;

    const data = (await response.json()) as { success?: string };
    if (data.success === "true") {
      logNotification(app.id);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
