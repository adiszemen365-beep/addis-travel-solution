import { useRef } from "react";
import { toast } from "sonner";
import {
  Camera,
  DownloadSimple,
  FilePdf,
  Images,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { MAX_FILE_BYTES } from "../constants";
import { useT } from "../i18n";
import { readFileAsDataUrl } from "../store";
import type { StoredFile } from "../types";

interface DocumentUploadProps {
  photo: string;
  onPhotoChange: (dataUrl: string) => void;
  documents: StoredFile[];
  onDocumentsChange: (documents: StoredFile[]) => void;
}

const DOC_SLOTS = [
  { key: "passport", labelKey: "apply.docPassport" },
  { key: "education", labelKey: "apply.docEducation" },
  { key: "other", labelKey: "apply.docOther" },
];

export default function DocumentUpload({
  photo,
  onPhotoChange,
  documents,
  onDocumentsChange,
}: DocumentUploadProps) {
  const { t } = useT();
  const cameraInput = useRef<HTMLInputElement | null>(null);
  const galleryInput = useRef<HTMLInputElement | null>(null);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t("apply.fileTooLarge"));
      return;
    }
    try {
      onPhotoChange(await readFileAsDataUrl(file));
    } catch {
      toast.error("ፎቶውን ማንበብ አልተቻለም።");
    }
  };

  const addDocument = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t("apply.fileTooLarge"));
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onDocumentsChange([
        ...documents,
        { name: file.name, type: file.type || "application/octet-stream", dataUrl },
      ]);
    } catch {
      toast.error("ፋይሉን ማንበብ አልተቻለም።");
    }
  };

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-[18px] font-extrabold text-[#16232E]">
          {t("apply.photoLabel")}
        </h2>
        <p className="mt-1 text-[15px] text-[#16232E]/65">{t("apply.photoHint")}</p>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-xl border border-[#16232E]/15 bg-[#EEF5FB]">
            {photo ? (
              <img
                src={photo}
                alt={t("apply.photoLabel")}
                width={224}
                height={256}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#2B7BB9]">
                <Camera size={26} weight="duotone" />
                <span className="text-[13px] font-semibold">
                  {t("apply.photoLabel")}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              ref={cameraInput}
              type="file"
              accept="image/*"
              capture="user"
              className="sr-only"
              onChange={(event) => {
                void pickPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <input
              ref={galleryInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                void pickPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => cameraInput.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#a80d26]"
            >
              <Camera size={18} weight="bold" />
              {t("apply.takePhoto")}
            </button>
            <button
              type="button"
              onClick={() => galleryInput.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-[#16232E]/15 px-5 py-3 text-[15px] font-semibold text-[#16232E] transition-colors hover:border-[#2B7BB9] hover:text-[#2B7BB9]"
            >
              <Images size={18} weight="bold" />
              {t("apply.fromGallery")}
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-[18px] font-extrabold text-[#16232E]">
          {t("apply.docsLabel")}
        </h2>
        <p className="mt-1 text-[15px] text-[#16232E]/65">
          {t("apply.uploadHint")}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {DOC_SLOTS.map((slot) => {
            const id = `doc-${slot.key}`;
            return (
              <div
                key={slot.key}
                className="rounded-xl border border-dashed border-[#2B7BB9]/40 bg-[#EEF5FB]/60 p-4"
              >
                <label
                  htmlFor={id}
                  className="text-[15px] font-bold text-[#16232E]"
                >
                  {t(slot.labelKey)}
                </label>
                <p className="mt-1 text-[13px] text-[#16232E]/60">
                  {t("apply.uploadHint")}
                </p>
                <input
                  id={id}
                  type="file"
                  accept="application/pdf,image/*"
                  className="sr-only"
                  onChange={(event) => {
                    void addDocument(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <label
                  htmlFor={id}
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#2B7BB9] ring-1 ring-[#2B7BB9]/25 transition-colors hover:bg-[#2B7BB9] hover:text-white"
                >
                  <UploadSimple size={16} weight="bold" />
                  {t("common.add")}
                </label>
              </div>
            );
          })}
        </div>

        {documents.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-2">
            {documents.map((doc, index) => (
              <li
                key={`${doc.name}-${index}`}
                className="flex items-center gap-3 rounded-lg border border-[#16232E]/10 bg-white px-3 py-2"
              >
                <FilePdf size={20} weight="duotone" className="shrink-0 text-[#C8102E]" />
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[#16232E]">
                  {doc.name}
                </span>
                <a
                  href={doc.dataUrl}
                  download={doc.name}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-[#2B7BB9] hover:bg-[#EEF5FB]"
                >
                  <DownloadSimple size={15} weight="bold" />
                  {t("common.download")}
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onDocumentsChange(documents.filter((_, i) => i !== index))
                  }
                  aria-label={t("common.remove")}
                  className="rounded-md p-1 text-[#16232E]/50 transition-colors hover:bg-[#C8102E]/10 hover:text-[#C8102E]"
                >
                  <X size={16} weight="bold" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}