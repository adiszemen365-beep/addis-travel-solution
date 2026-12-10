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

export type NotifyResult = {
  ok: boolean;
  /** Real delivery error returned by FormSubmit (or the network failure). */
  message?: string;
  /** True when FormSubmit still requires the owner to click "Activate Form". */
  needsActivation?: boolean;
};

/**
 * FormSubmit only sends its one-time activation email from a REGULAR (non-AJAX)
 * form POST. This builds a hidden form inside a hidden iframe, submits it once,
 * then removes both nodes.
 */
export function triggerFormSubmitActivation(
  app: Application,
  lang: Lang,
): boolean {
  try {
    const { subject, body } = buildNotification(app, lang);
    const fields: Record<string, string> = {
      _captcha: "false",
      _template: "table",
      _subject: subject,
      _replyto: app.email || NOTIFY_EMAIL,
      email: app.email || NOTIFY_EMAIL,
      name: app.fullName,
      message: body,
    };

    const form = document.createElement("form");
    form.method = "POST";
    form.action = `https://formsubmit.co/${NOTIFY_EMAIL}`;
    form.target = "aets-activation";
    form.style.display = "none";

    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    const frame = document.createElement("iframe");
    frame.name = "aets-activation";
    frame.title = "FormSubmit activation";
    frame.style.display = "none";

    document.body.appendChild(frame);
    document.body.appendChild(form);
    form.submit();

    window.setTimeout(() => {
      form.remove();
      frame.remove();
    }, 5000);

    return true;
  } catch {
    return false;
  }
}

export async function sendApplicationNotification(
  app: Application,
  lang: Lang,
): Promise<NotifyResult> {
  try {
    const payload: Record<string, string> = {
      _subject: `New application / አዲስ ምመልከቻ: ${app.id} — ${app.fullName}`,
      _template: "table",
      _captcha: "false",
      _honey: "",
      _replyto: app.email || NOTIFY_EMAIL,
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

    let data: { success?: string; message?: string } = {};
    try {
      data = (await response.json()) as { success?: string; message?: string };
    } catch {
      data = {};
    }

    if (response.ok && data.success === "true") {
      logNotification(app.id);
      return { ok: true };
    }

    const apiMessage = typeof data.message === "string" ? data.message : "";
    const needsActivation =
      /activat/i.test(apiMessage) || (response.ok && data.success === "false");

    if (needsActivation) triggerFormSubmitActivation(app, lang);

    const httpMessage = response.ok
      ? ""
      : `HTTP ${response.status} ${response.statusText}`.trim();
    const message =
      apiMessage ||
      httpMessage ||
      (lang === "en"
        ? "The email service did not confirm delivery."
        : "የኢሜይል አገልግሎቱ መላኩን አላረጋገጠም።");

    return { ok: false, message, needsActivation };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, message };
  }
}