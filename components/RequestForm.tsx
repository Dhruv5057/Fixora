import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, X } from "lucide-react";
import { requestSchema, services, todayInIndia, type Service, type RequestDetails } from "@/lib/request";

type Props = {
  initial: Service;
  hi: boolean;
  labels: readonly string[];
  dismiss: () => void;
};

async function postRequest(data: RequestDetails) {
  const response = await fetch("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(30000)
  });
  if (response.status === 400) return { kind: "invalid" } as const;
  if (!response.ok) return { kind: "failed" } as const;
  const result = await response.json();
  if (result?.success !== true || typeof result.requestId !== "string" || !result.requestId.trim()) {
    throw new Error("Missing confirmation");
  }
  return { kind: "saved", id: result.requestId as string } as const;
}

export default function RequestForm({ initial, hi, labels, dismiss }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState<RequestDetails | null>(null);
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [requestId, setRequestId] = useState("");
  const pending = useRef(false);

  async function submitRequest() {
    if (!review || pending.current || requestId) return;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      const result = await postRequest(review);
      if (result.kind === "saved") {
        setRequestId(result.id);
        dialog.current?.scrollTo(0, 0);
      } else if (result.kind === "invalid") {
        setMessage(t("Edit your details and check the date and phone number.",
          "जानकारी बदलें और तारीख व फ़ोन नंबर जाँचें।"));
      } else {
        setMessage(t("We couldn't save your request. Please try again later.",
          "अनुरोध सेव नहीं हुआ। थोड़ी देर बाद फिर कोशिश करें।"));
      }
    } catch {
      setMessage(t("We couldn't confirm your request. Please check before submitting again to avoid a duplicate.",
        "अनुरोध की पुष्टि नहीं हो सकी। दोबारा भेजने से पहले जाँच लें।"));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RequestDetails>({
    resolver: zodResolver(requestSchema(hi)),
    defaultValues: { service: initial, language: hi ? "Hindi" : "English" }
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const fields = {
    service: t("Service type", "सेवा का प्रकार"),
    name: t("Full name", "पूरा नाम"),
    phone: t("Phone number", "फ़ोन नंबर"),
    area: t("City / Area", "शहर / इलाका"),
    date: t("Preferred date", "पसंदीदा तारीख"),
    language: t("Language", "भाषा"),
    notes: t("Notes (optional)", "अतिरिक्त जानकारी (वैकल्पिक)")
  };
  const input = "mt-1 block w-full min-w-0 rounded-xl border border-gray-300 bg-white p-2.5 text-base font-normal focus:outline-violet-600";
  const primary = "mt-5 w-full cursor-pointer rounded-xl bg-[#6540dd] py-3 font-semibold text-white hover:bg-violet-800 disabled:opacity-60";
  function error(key: keyof RequestDetails) {
    return errors[key] && <span role="alert" className="mt-1 block text-sm text-red-700">{errors[key]?.message}</span>;
  }

  return (
    <dialog ref={dialog} aria-labelledby="request-title" onCancel={e => { e.preventDefault(); if (!pending.current) dismiss(); }}
      className="m-auto max-h-[92dvh] w-[min(460px,94vw)] overflow-auto rounded-3xl bg-white p-6 text-[#211e30] shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 id="request-title" className="text-2xl font-bold">
          {requestId ? t("Request received", "अनुरोध दर्ज हो गया") : review ? t("Review request", "अनुरोध जाँचें") : t("Request a service", "सेवा का अनुरोध करें")}
        </h2>
        <button type="button" disabled={busy} className="cursor-pointer" aria-label={t("Close","बंद करें")} onClick={dismiss}><X /></button>
      </div>
      <form hidden={!!review} noValidate onSubmit={handleSubmit(data => setReview(data))}>
        <div className="grid gap-3 text-sm font-medium">
          <label>{fields.service}
            <select {...register("service")} className={input}>
              {services.map((s,i) => <option key={s} value={s}>{labels[i]}</option>)}
            </select>{error("service")}
          </label>
          <label>{fields.name}<input {...register("name")} className={input} autoComplete="name" maxLength={90} required />{error("name")}</label>
          <label>{fields.phone}<input {...register("phone")} type="tel" className={input} autoComplete="tel" required />{error("phone")}</label>
          <label>{fields.area}<input {...register("area")} className={input} maxLength={120} required />{error("area")}</label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="min-w-0">{fields.date}<input {...register("date")} type="date" min={todayInIndia()} className={input} required />{error("date")}</label>
            <label>{fields.language}
              <select {...register("language")} className={input}>
                <option value="English">English</option><option value="Hindi">हिंदी</option>
              </select>{error("language")}
            </label>
          </div>
          <label>{fields.notes}<textarea {...register("notes")} rows={2} maxLength={800} className={input} />{error("notes")}</label>
        </div>
        <button type="submit" disabled={isSubmitting} className={primary}>{t("Review request", "अनुरोध जाँचें")}</button>
      </form>
      {requestId && <div role="status" className="text-center">
        <CheckCircle2 size={50} className="mx-auto text-emerald-600" aria-hidden="true" />
        <p className="mt-4">{t("Your request was saved. Keep this request ID for reference.",
          "आपका अनुरोध सेव हो गया है। यह अनुरोध आईडी संभाल कर रखें।")}</p>
        <code className="mt-4 block select-all break-all rounded-xl bg-violet-50 p-3 text-violet-900">{requestId}</code>
        <button type="button" className={primary} onClick={dismiss}>{t("Done","ठीक है")}</button>
      </div>}
      {review && !requestId && <>
        <dl className="space-y-3">
          {(Object.keys(fields) as Array<keyof RequestDetails>).map(key =>
            <div key={key}><dt className="text-sm text-gray-500">{fields[key]}</dt>
            <dd className="wrap-break-words font-medium">{key==="service" ? labels[services.indexOf(review.service)] :
              key==="language" && review.language==="Hindi" ? "हिंदी" : review[key] || "—"}</dd></div>)}
        </dl>
        {message && <p role="alert" className="mt-3 text-sm text-red-700">{message}</p>}
        <button type="button" disabled={busy} className={primary} onClick={submitRequest}>
          {busy ? t("Submitting…","भेज रहे हैं…") : t("Submit request","अनुरोध भेजें")}
        </button>
        <button type="button" disabled={busy} className="mt-2 w-full cursor-pointer py-2 text-violet-700"
          onClick={() => {setMessage(""); setReview(null);}}>
          {t("Edit details","जानकारी बदलें")}
        </button>
      </>}
    </dialog>
  );
}
