import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Signature } from "@phosphor-icons/react";
import { useT } from "../i18n";

interface SignaturePadProps {
  onChange: (dataUrl: string) => void;
}

export default function SignaturePad({ onChange }: SignaturePadProps) {
  const { t } = useT();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);

  const prepare = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#16232E";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, []);

  useEffect(() => {
    prepare();
  }, [prepare]);

  const pointFrom = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const handleDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    drawing.current = true;
    last.current = pointFrom(event);
    const ctx = canvas.getContext("2d");
    if (!ctx || !last.current) return;
    ctx.beginPath();
    ctx.arc(last.current.x, last.current.y, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = "#16232E";
    ctx.fill();
    setHasInk(true);
  };

  const handleMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    event.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const previous = last.current;
    if (!canvas || !ctx || !previous) return;
    const next = pointFrom(event);
    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    last.current = next;
  };

  const finish = () => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    const canvas = canvasRef.current;
    if (canvas) onChange(canvas.toDataURL("image/png"));
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, rect.width, rect.height);
    setHasInk(false);
    onChange("");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor="signature-pad"
          className="flex items-center gap-2 text-[15px] font-bold text-[#16232E]"
        >
          <Signature size={18} weight="bold" className="text-[#C8102E]" />
          {t("apply.signatureLabel")}
        </label>
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-2 rounded-full border border-[#16232E]/15 px-4 py-2 text-[14px] font-semibold text-[#16232E] transition-colors hover:border-[#C8102E] hover:text-[#C8102E]"
        >
          <Eraser size={16} weight="bold" />
          {t("apply.signatureClear")}
        </button>
      </div>
      <p className="mt-1 text-[14px] text-[#16232E]/65">
        {t("apply.signatureHint")}
      </p>
      <div className="relative mt-3 overflow-hidden rounded-xl border border-[#16232E]/15 bg-white">
        <canvas
          id="signature-pad"
          ref={canvasRef}
          role="img"
          aria-label={t("apply.signatureLabel")}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={finish}
          onPointerLeave={finish}
          onPointerCancel={finish}
          className="h-44 w-full touch-none"
          style={{ touchAction: "none" }}
        />
        {!hasInk ? (
          <span className="pointer-events-none absolute inset-x-0 bottom-12 text-center text-[14px] font-medium text-[#16232E]/35">
            {t("apply.signatureHint")}
          </span>
        ) : null}
        <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b-2 border-dashed border-[#D9A62E]/70" />
      </div>
    </div>
  );
}