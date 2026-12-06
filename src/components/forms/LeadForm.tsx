"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Link } from "@/i18n/navigation";
import { CONTACT_PREFERENCE, OCCUPANCY, OWNERSHIP, PROPERTY_TYPES, STEPS, TIMELINE, fieldErrors, type PropertyType } from "@/lib/lead-schema";
import { CONTACT } from "@/lib/site";
import { ChoiceGroup, FieldShell, TextArea, TextInput } from "./fields";
import { pad } from "@/lib/utils";

type Values = {
  propertyType: string;
  postalCode: string;
  city: string;
  units: string;
  occupancy: string;
  ownership: string;
  timeline: string;
  askingPrice: string;
  message: string;
  name: string;
  email: string;
  phone: string;
  contactPreference: string;
  consent: boolean;
  website: string; // honeypot
};

const EMPTY: Values = {
  propertyType: "",
  postalCode: "",
  city: "",
  units: "",
  occupancy: "",
  ownership: "",
  timeline: "",
  askingPrice: "",
  message: "",
  name: "",
  email: "",
  phone: "",
  contactPreference: "phone",
  consent: false,
  website: "",
};

const TEST_DATA: Record<"nl" | "en", Omit<Values, "website">> = {
  nl: {
    propertyType: "apartment-building",
    postalCode: "04105",
    city: "Leipzig",
    units: "8",
    occupancy: "fully-rented",
    ownership: "heirs",
    timeline: "3-months",
    askingPrice: "1.250.000",
    message: "Testaanvraag. Gründerzeitpand met 8 woningen, dak in 2019 vernieuwd, twee huurders sinds de jaren 90.",
    name: "Jan de Vries",
    email: "jan.devries@example.com",
    phone: "+31 6 12345678",
    contactPreference: "phone",
    consent: true,
  },
  en: {
    propertyType: "apartment-building",
    postalCode: "04105",
    city: "Leipzig",
    units: "8",
    occupancy: "fully-rented",
    ownership: "heirs",
    timeline: "3-months",
    askingPrice: "1.250.000",
    message: "Test inquiry. Gründerzeit building with 8 flats, roof redone in 2019, two tenants since the nineties.",
    name: "Anna Becker",
    email: "anna.becker@example.com",
    phone: "+49 151 23456789",
    contactPreference: "email",
    consent: true,
  },
};

// field -> step, to jump back when the API rejects a field
const FIELD_STEP: Record<string, number> = Object.fromEntries(STEPS.flatMap((schema, i) => Object.keys(schema.shape).map((k) => [k, i])));

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "error"; code: string } | { kind: "done"; reference: string };

export function LeadForm({ initialType }: { initialType?: PropertyType }) {
  const t = useTranslations("form");
  const tt = useTranslations("types");
  const locale = useLocale();

  const [values, setValues] = useState<Values>({ ...EMPTY, propertyType: initialType ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // focus the step heading so screen readers announce the new step
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, status.kind]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key])
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
  };

  function fillTestData() {
    setValues((v) => ({ ...v, ...(TEST_DATA[locale as "nl" | "en"] ?? TEST_DATA.en) }));
    setErrors({});
    setStatus({ kind: "idle" });
  }

  const err = (key: string) => (errors[key] ? t(`errors.${errors[key]}` as "errors.required") : undefined);

  function focusFirstError(errs: Record<string, string>) {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
    });
  }

  function validateStep(i: number) {
    const result = STEPS[i].safeParse(values);
    if (result.success) return true;
    const errs = fieldErrors(result.error);
    setErrors(errs);
    focusFirstError(errs);
    return false;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validateStep(step)) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }

    setStatus({ kind: "submitting" });
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith("utm_")));

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          locale,
          startedAt: startedAt.current,
          sourcePath: window.location.pathname + window.location.search,
          utm: Object.keys(utm).length ? utm : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setStatus({ kind: "done", reference: data.reference });
        return;
      }
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        const firstStep = Math.min(...Object.keys(data.fields).map((k) => FIELD_STEP[k] ?? 0));
        setStep(firstStep);
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({ kind: "error", code: res.status === 429 ? "rate_limited" : "server" });
    } catch {
      setStatus({ kind: "error", code: "network" });
    }
  }

  if (status.kind === "done") {
    return (
      <div ref={topRef} className="scroll-mt-28 border border-ink/15 bg-white/50 p-7 sm:p-12" aria-live="polite">
        <p className="eyebrow flex items-center gap-3 text-beacon-ink">
          <span aria-hidden="true" className="size-2.5 rotate-45 bg-beacon" />
          {t("success.eyebrow")}
        </p>
        <h2 ref={headingRef} tabIndex={-1} className="display-md mt-6 outline-none">
          {t("success.title", { name: values.name.split(" ")[0] })}
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80">
          {t.rich("success.body", {
            reference: status.reference,
            channel: t(values.contactPreference === "email" ? "success.channelEmail" : "success.channelPhone"),
          })}
        </p>
        <p className="mt-4 max-w-lg leading-relaxed text-muted">{t("success.tip")}</p>
        <p className="mt-8 inline-block border border-ink/20 px-5 py-3 font-display text-2xl tracking-wide text-ink">{status.reference}</p>
        <div className="mt-10">
          <Link href="/" className={buttonStyles.outline}>
            {t("success.home")}
          </Link>
        </div>
      </div>
    );
  }

  const stepNames = t.raw("steps") as string[];
  const submitting = status.kind === "submitting";

  return (
    <div ref={topRef} className="scroll-mt-28 border border-ink/15 bg-white/50">
      <div className="border-b border-ink/15 px-6 pt-6 sm:px-10 sm:pt-8">
        {/* test assignment: one click fills every step with dummy data */}
        <button
          type="button"
          onClick={fillTestData}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-dashed border-beacon-ink/50 px-4 py-1.5 text-[0.6875rem] font-semibold tracking-[0.14em] text-beacon-ink uppercase transition-colors hover:bg-beacon hover:text-on-beacon"
        >
          {t("fillTest")}
        </button>
        <ol className="flex gap-6 sm:gap-10">
          {stepNames.map((name, i) => (
            <li
              key={name}
              aria-current={i === step ? "step" : undefined}
              className={`relative pb-5 text-[0.6875rem] font-semibold tracking-[0.16em] uppercase transition-colors ${
                i === step ? "text-ink" : i < step ? "text-ink/75" : "text-muted"
              }`}
            >
              <span className="mr-2 font-display text-sm tracking-normal text-beacon-ink italic normal-case">{pad(i + 1)}</span>
              <span className={i === step ? "" : "hidden sm:inline"}>{name}</span>
              <span
                aria-hidden="true"
                className={`absolute -bottom-px left-0 h-0.5 bg-beacon transition-all duration-500 ease-out-soft ${i === step ? "w-full" : i < step ? "w-full opacity-30" : "w-0"}`}
              />
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={onSubmit} noValidate className="px-6 py-8 sm:px-10 sm:py-10">
        <p className="sr-only" aria-live="polite">
          {t("stepOf", { current: step + 1, total: STEPS.length })}
        </p>
        <h2 ref={headingRef} tabIndex={-1} className="mb-8 text-[2rem] leading-tight outline-none">
          {stepNames[step]}
        </h2>

        {/* honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>

        {step === 0 && (
          <div className="space-y-9">
            <ChoiceGroup
              name="propertyType"
              legend={t("propertyType")}
              size="lg"
              options={PROPERTY_TYPES.map((v) => ({ value: v, label: tt(`${v}.name`), sub: tt(`${v}.local`) }))}
              value={values.propertyType}
              onChange={(v) => set("propertyType", v)}
              error={err("propertyType")}
            />
            <div className="grid gap-8 sm:grid-cols-[minmax(0,10rem)_1fr]">
              <FieldShell id="postalCode" label={t("postalCode")} error={err("postalCode")}>
                <TextInput
                  id="postalCode"
                  name="postalCode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  placeholder={t("postalCodePlaceholder")}
                  value={values.postalCode}
                  onChange={(e) => set("postalCode", e.target.value.replace(/\D/g, ""))}
                  invalid={!!errors.postalCode}
                />
              </FieldShell>
              <FieldShell id="city" label={t("city")} error={err("city")}>
                <TextInput
                  id="city"
                  name="city"
                  autoComplete="address-level2"
                  placeholder={t("cityPlaceholder")}
                  value={values.city}
                  onChange={(e) => set("city", e.target.value)}
                  invalid={!!errors.city}
                />
              </FieldShell>
            </div>
            <FieldShell id="units" label={t("units")} hint={t("unitsHint")} error={err("units")} className="max-w-xs">
              <TextInput
                id="units"
                name="units"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={values.units}
                onChange={(e) => set("units", e.target.value)}
                invalid={!!errors.units}
              />
            </FieldShell>
            <ChoiceGroup
              name="occupancy"
              legend={t("occupancy")}
              columns="sm:grid-cols-3"
              options={OCCUPANCY.map((v) => ({ value: v, label: t(`occupancyOptions.${v}`) }))}
              value={values.occupancy}
              onChange={(v) => set("occupancy", v)}
              error={err("occupancy")}
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-9">
            <ChoiceGroup
              name="ownership"
              legend={t("ownership")}
              options={OWNERSHIP.map((v) => ({ value: v, label: t(`ownershipOptions.${v}`) }))}
              value={values.ownership}
              onChange={(v) => set("ownership", v)}
              error={err("ownership")}
            />
            <ChoiceGroup
              name="timeline"
              legend={t("timeline")}
              options={TIMELINE.map((v) => ({ value: v, label: t(`timelineOptions.${v}`) }))}
              value={values.timeline}
              onChange={(v) => set("timeline", v)}
              error={err("timeline")}
            />
            <FieldShell
              id="askingPrice"
              label={t("askingPrice")}
              hint={t("askingPriceHint")}
              optional={t("optional")}
              error={err("askingPrice")}
              className="max-w-sm"
            >
              <div className="relative">
                <span aria-hidden="true" className="absolute top-1/2 left-0 -translate-y-1/2 text-lg text-ink/65">
                  €
                </span>
                <TextInput
                  id="askingPrice"
                  name="askingPrice"
                  inputMode="numeric"
                  className="pl-6"
                  value={values.askingPrice}
                  onChange={(e) => set("askingPrice", e.target.value)}
                  invalid={!!errors.askingPrice}
                />
              </div>
            </FieldShell>
            <FieldShell id="message" label={t("message")} optional={t("optional")} error={err("message")}>
              <TextArea
                id="message"
                name="message"
                rows={4}
                maxLength={2000}
                placeholder={t("messagePlaceholder")}
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                invalid={!!errors.message}
              />
            </FieldShell>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-9">
            <FieldShell id="name" label={t("name")} error={err("name")}>
              <TextInput id="name" name="name" autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} />
            </FieldShell>
            <div className="grid gap-9 sm:grid-cols-2">
              <FieldShell id="email" label={t("email")} error={err("email")}>
                <TextInput
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => set("email", e.target.value)}
                  invalid={!!errors.email}
                />
              </FieldShell>
              <FieldShell id="phone" label={t("phone")} hint={t("phoneHint")} error={err("phone")}>
                <TextInput
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  invalid={!!errors.phone}
                />
              </FieldShell>
            </div>
            <ChoiceGroup
              name="contactPreference"
              legend={t("contactPreference")}
              options={CONTACT_PREFERENCE.map((v) => ({ value: v, label: t(`contactPreferenceOptions.${v}`) }))}
              value={values.contactPreference}
              onChange={(v) => set("contactPreference", v)}
              error={err("contactPreference")}
            />
            <div>
              <label className="flex cursor-pointer items-start gap-4">
                <input
                  type="checkbox"
                  name="consent"
                  checked={values.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  aria-invalid={!!errors.consent || undefined}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  className="mt-1 size-5 shrink-0 cursor-pointer accent-ink"
                />
                <span className="text-[0.9375rem] leading-relaxed text-ink/80">
                  {t.rich("consent", {
                    link: (chunks) => (
                      <Link href="/privacy" target="_blank" className="text-ink underline underline-offset-4 hover:text-beacon-ink">
                        {chunks}
                      </Link>
                    ),
                  })}
                </span>
              </label>
              {errors.consent && (
                <p id="consent-error" role="alert" className="mt-2 text-sm font-medium text-error">
                  {err("consent")}
                </p>
              )}
            </div>
          </div>
        )}

        {status.kind === "error" && (
          <p role="alert" className="mt-8 border-l-2 border-error bg-error/5 px-4 py-3 text-[0.9375rem] text-error">
            {t(`errors.${status.code}` as "errors.server", { email: CONTACT.email })}
          </p>
        )}

        <div className="mt-10 flex items-center justify-between gap-4 border-t border-ink/15 pt-8">
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className={`${buttonStyles.text} decoration-transparent`}>
              <Arrow className="w-6 rotate-180" />
              {t("back")}
            </button>
          ) : (
            <span className="text-sm text-muted">{t("stepOf", { current: 1, total: STEPS.length })}</span>
          )}
          <button type="submit" disabled={submitting} className={`${buttonStyles.primary} disabled:cursor-wait disabled:opacity-70`}>
            {submitting ? t("submitting") : step === STEPS.length - 1 ? t("submit") : t("next")}
            {!submitting && <Arrow className="w-6 transition-transform duration-300 group-hover:translate-x-1" />}
          </button>
        </div>
      </form>
    </div>
  );
}
