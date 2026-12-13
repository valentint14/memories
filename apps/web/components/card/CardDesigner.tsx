"use client";

import "@/lib/card/card.css";
import { useActionState, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { saveGuestPageDesign, startPrintOrderForm } from "@/lib/actions/print-orders";
import type { FormState } from "@/lib/actions/self-service";
import {
  DATE_MAX,
  NAME_MAX,
  PRESETS,
  TEXT_MAX,
  pdfFileName,
  sheet,
  type CardBackground,
  type CardFormat,
  type CardMode,
  type CardVariant,
} from "@/lib/card/layout";
import type { GuestCardDesign } from "@/lib/card/guest-card";
import { downloadBlob, fitMotif, sheetPdf } from "@/lib/card/pdf";
import { PRINT_CREAM_CARD_MINOR, PRINT_EXTRA_CARD_MINOR, PRINT_MAX_QUANTITY, PRINT_MIN_QUANTITY, printQuote } from "@/lib/card/pricing";
import { PRINT_DELIVERY_WORKING_DAYS } from "@memories/shared";
import { formatDate, formatMoney, t, type MessageKey } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { GuestCard } from "../guest/GuestCard";
import { Sheet } from "../ui/Sheet";
import { SheetActions } from "../ui/SheetActions";

export interface PrintOrderView {
  status: "open" | "paid" | "shipped" | "failed" | "expired" | "refund_due";
  format: CardFormat;
  background: CardBackground;
  quantity: number;
  shippedAt: string | null;
  tracking: string | null;
}

const MM = 96 / 25.4;
const VARIANTS: CardVariant[] = ["clasic", "amuzant", "varstnici"];
const FORMATS: CardFormat[] = ["a6", "7x9"];
const BACKGROUNDS: CardBackground[] = ["alb", "crem"];
const MODES: CardMode[] = ["acasa", "tipografie"];

/** Un grup de opțiuni ca rând de butoane (radio nativ, ca la alegerea perioadei de păstrare). */
function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  label,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: T[];
  label: (o: T) => string;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap pt-px pl-px">
      <legend className={`${ui.label} mb-2 w-full`}>{legend}</legend>
      {options.map((o) => (
        <label
          key={o}
          className="-mt-px -ml-px flex min-h-12 min-w-24 flex-1 cursor-pointer items-center justify-center border border-ink px-3 py-2 text-center text-sm has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
        >
          <input
            type="radio"
            name={name}
            value={o}
            checked={value === o}
            onChange={() => {
              onChange(o);
            }}
            className="sr-only"
          />
          {label(o)}
        </label>
      ))}
    </fieldset>
  );
}

const PRESET_GROUPS = [...new Set(PRESETS.map(([group]) => group))];

/**
 * Eticheta unei opțiuni din „Alege un text”: începutul textului, întreg în câmpul de dedesubt. Safari pe
 * telefon adaugă la lățimea paginii lățimea celei mai lungi opțiuni (chiar dacă lista e cât coloana),
 * așa că opțiunile rămân scurte.
 */
function optionLabel(text: string, max = 28): string {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(" ", max - 1);
  return `${text.slice(0, cut > 0 ? cut : max - 1).replace(/[\s,.:;?!]+$/u, "")}…`;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={ui.label}>
        {label}
      </label>
      {children}
      {error !== undefined && (
        <p id={`${id}-error`} className={ui.fieldError}>
          {t(error as MessageKey)}
        </p>
      )}
    </div>
  );
}

/**
 * Editorul cartonașului cu codul QR al evenimentului (006): alegerile din stânga, previzualizarea,
 * descărcarea PDF-ului (făcut în browser) și comanda tipărită prin Krafted by AVIFY.
 */
export function CardDesigner({
  eventId,
  qrSvg,
  domain,
  defaultName,
  defaultDate,
  retentionMonths,
  order,
  saved = null,
}: {
  eventId: string;
  qrSvg: string;
  domain: string;
  defaultName: string;
  defaultDate: string;
  retentionMonths: number;
  order: PrintOrderView | null;
  /** Designul folosit deja pe pagina invitaților (006/FR-020); editorul pornește de la el. */
  saved?: GuestCardDesign | null;
}) {
  const initialText = saved !== null && saved.design.text !== "" ? saved.design.text : (PRESETS[1]?.[1] ?? "");
  const [variant, setVariant] = useState<CardVariant>(saved?.design.variant ?? "clasic");
  const [name, setName] = useState(saved?.design.name ?? defaultName.slice(0, NAME_MAX));
  const [date, setDate] = useState(saved?.design.date ?? defaultDate);
  const [preset, setPreset] = useState(PRESETS.findIndex(([, x]) => x === initialText));
  const [text, setText] = useState(initialText);
  const [format, setFormat] = useState<CardFormat>("a6");
  const [background, setBackground] = useState<CardBackground>(saved?.background ?? "alb");
  const [mode, setMode] = useState<CardMode>("acasa");
  const [download, setDownload] = useState<{ status: "idle" | "busy" | "done" | "error"; file?: string }>({ status: "idle" });

  const design = { variant, name, date, text };
  // Pe pagina invitaților, varianta pentru vârstnici nu are text (pașii îi țin locul).
  const guestCard: GuestCardDesign = { design: { variant, name: name.trim(), date: date.trim(), text: variant === "varstnici" ? "" : text.trim() }, background };
  const guestKey = JSON.stringify(guestCard);
  const [savedKey, setSavedKey] = useState(saved === null ? null : JSON.stringify(saved));
  const [guestSave, setGuestSave] = useState<"idle" | "busy" | "error" | "invalid">("idle");

  async function onSaveGuestPage() {
    setGuestSave("busy");
    const result = await saveGuestPageDesign({ eventId, design: guestCard.design, background });
    if (result.ok) {
      setSavedKey(guestKey);
      setGuestSave("idle");
    } else {
      setGuestSave(result.error === "VALIDATION" ? "invalid" : "error");
    }
  }
  const guestStatus =
    guestSave === "busy"
      ? t("card.guest.saving")
      : guestSave === "invalid"
        ? t("card.guest.invalid")
        : guestSave === "error"
          ? t("card.guest.failed")
          : savedKey === guestKey
            ? t("card.guest.saved")
            : savedKey === null
              ? t("card.guest.default")
              : t("card.guest.changed");
  // Previzualizarea arată cartonașul (cu marginea de tăiere); PDF-ul folosește locul de tipar ales.
  const preview = useMemo(
    () => sheet({ design: { variant, name, date, text }, format, mode: "tipografie", background, qrSvg, domain }),
    [variant, name, date, text, format, background, qrSvg, domain],
  );
  const sheetClass = `cq-foaie${format === "7x9" ? " cq-mic" : ""}`;

  const boxRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvail(entry?.contentRect.width ?? 0);
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, []);
  const [pw, ph] = preview.page;
  const scale = Math.min(1.25, avail / (pw * MM));

  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    fitMotif(el);
    let alive = true;
    // ilustrația se potrivește din nou după ce textul are fonturile finale
    void document.fonts.ready.then(() => {
      if (alive) fitMotif(el);
    });
    return () => {
      alive = false;
    };
  }, [preview, scale]);

  async function onDownload() {
    setDownload({ status: "busy" });
    try {
      const page = sheet({ design, format, mode, background, qrSvg, domain });
      const pdf = await sheetPdf(page.html, sheetClass, page.page);
      const file = pdfFileName(name, format, mode);
      downloadBlob(pdf, file);
      setDownload({ status: "done", file });
    } catch (error) {
      console.error(error);
      setDownload({ status: "error" });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Sheet id="card-design" title={t("card.design")}>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5">
            <Field id="card-name" label={t("card.name")}>
              <input
                id="card-name"
                value={name}
                maxLength={NAME_MAX}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                className={ui.input}
              />
            </Field>
            <Field id="card-date" label={t("card.date")}>
              <input
                id="card-date"
                value={date}
                maxLength={DATE_MAX}
                onChange={(e) => {
                  setDate(e.target.value);
                }}
                className={ui.input}
              />
            </Field>
            <Choice legend={t("card.variant")} name="variant" value={variant} options={VARIANTS} label={(v) => t(`card.variant.${v}`)} onChange={setVariant} />
            {variant !== "varstnici" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="card-preset" className={ui.label}>
                  {t("card.text")}
                </label>
                <select
                  id="card-preset"
                  aria-label={t("card.textPreset")}
                  value={preset}
                  onChange={(e) => {
                    const i = Number(e.target.value);
                    setPreset(i);
                    const p = PRESETS[i];
                    if (p !== undefined) setText(p[1]);
                  }}
                  className={`${ui.input} w-full min-w-0`}
                >
                  {PRESET_GROUPS.map((group) => (
                    <optgroup key={group} label={group}>
                      {PRESETS.map(([g, value], i) =>
                        g === group ? (
                          <option key={value} value={i}>
                            {optionLabel(value)}
                          </option>
                        ) : null,
                      )}
                    </optgroup>
                  ))}
                  <option value={-1}>{t("card.textOwn")}</option>
                </select>
                <textarea
                  id="card-text"
                  aria-label={t("card.text")}
                  value={text}
                  maxLength={TEXT_MAX}
                  rows={3}
                  onChange={(e) => {
                    setText(e.target.value);
                    setPreset(PRESETS.findIndex(([, x]) => x === e.target.value));
                  }}
                  className={`${ui.textarea} w-full min-w-0`}
                />
              </div>
            )}
            <Choice legend={t("card.format")} name="format" value={format} options={FORMATS} label={(v) => t(`card.format.${v}`)} onChange={setFormat} />
            <div className="flex flex-col gap-1.5">
              <Choice
                legend={t("card.background")}
                name="background"
                value={background}
                options={BACKGROUNDS}
                label={(v) => t(`card.background.${v}`)}
                onChange={setBackground}
              />
              <p className={ui.hint}>{t("card.backgroundNote", { price: formatMoney(PRINT_CREAM_CARD_MINOR) })}</p>
            </div>
          </div>
          {/* `min-w-0`: lățimea fixă a foii nu lărgește coloana; previzualizarea se micșorează după ea. */}
          <div className="flex min-w-0 flex-col gap-2">
            <p className={ui.label}>{t("card.preview")}</p>
            <div ref={boxRef} className="w-full min-w-0">
              {/* Foaia se desenează abia după ce știm lățimea: la prima afișare, în mărime reală, Safari pe
                  telefon ar ține minte o pagină mai lată decât ecranul. */}
              {avail > 0 ? (
                <div className="relative mx-auto max-w-full overflow-hidden border border-rule [contain:paint]" style={{ width: pw * MM * scale, height: ph * MM * scale }}>
                  <div
                    ref={sheetRef}
                    data-testid="card-preview"
                    className={sheetClass}
                    style={{ width: `${String(pw)}mm`, height: `${String(ph)}mm`, transform: `scale(${String(scale)})`, transformOrigin: "0 0" }}
                    dangerouslySetInnerHTML={{ __html: preview.html }}
                  />
                </div>
              ) : (
                <div className="w-full border border-rule" style={{ aspectRatio: `${String(pw)} / ${String(ph)}` }} />
              )}
            </div>
          </div>
        </div>
      </Sheet>

      <Sheet id="card-guest" title={t("card.guest.title")}>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="leading-relaxed">{t("card.guest.explain")}</p>
            <SheetActions
              status={
                <p aria-live="polite" className={guestSave === "error" || guestSave === "invalid" ? ui.fieldError : ui.hint}>
                  {guestStatus}
                </p>
              }
            >
              <button
                type="button"
                onClick={() => {
                  void onSaveGuestPage();
                }}
                disabled={guestSave === "busy" || savedKey === guestKey}
                className={ui.buttonSecondary}
              >
                {t("card.guest.save")}
              </button>
            </SheetActions>
          </div>
          {/* Telefonul: cum arată capul paginii pe care o deschid invitații când scanează codul. */}
          <figure className="mx-auto flex w-full max-w-72 flex-col gap-2">
            <div data-testid="guest-preview" className="rounded-xs border-2 border-ink bg-paper p-2.5 pt-5">
              <GuestCard key={`${variant}-${background}`} card={guestCard} open preview />
            </div>
            <figcaption className={`${ui.hint} text-center`}>{t("card.guest.previewCaption")}</figcaption>
          </figure>
        </div>
      </Sheet>

      <Sheet id="card-download" title={t("card.downloadTitle")}>
        <p className="leading-relaxed">{t("card.downloadExplain")}</p>
        <div className="flex flex-col gap-1.5">
          <Choice legend={t("card.mode")} name="mode" value={mode} options={MODES} label={(v) => t(`card.mode.${v}`)} onChange={setMode} />
          <p className={ui.hint}>{t(`card.modeNote.${mode}`)}</p>
        </div>
        <SheetActions
          status={
            <p aria-live="polite" className={download.status === "error" ? ui.fieldError : ui.hint}>
              {download.status === "busy" && t("card.downloading")}
              {download.status === "done" && t("card.downloaded", { file: download.file ?? "" })}
              {download.status === "error" && t("card.downloadFailed")}
            </p>
          }
        >
          <button
            type="button"
            onClick={() => {
              void onDownload();
            }}
            disabled={download.status === "busy"}
            className={ui.buttonSecondary}
          >
            {t("card.download")}
          </button>
        </SheetActions>
      </Sheet>

      <Sheet id="card-order" title={t("card.orderTitle")}>
        <OrderPanel
          eventId={eventId}
          retentionMonths={retentionMonths}
          order={order}
          format={format}
          background={background}
          design={design}
        />
      </Sheet>
    </div>
  );
}

const SHIP_FIELDS = [
  ["shipName", "card.ship.name", "name"],
  ["shipPhone", "card.ship.phone", "tel"],
  ["shipAddress", "card.ship.address", "street-address"],
  ["shipCity", "card.ship.city", "address-level2"],
  ["shipCounty", "card.ship.county", "address-level1"],
  ["shipPostalCode", "card.ship.postalCode", "postal-code"],
  ["shipNotes", "card.ship.notes", "off"],
] as const satisfies readonly (readonly [string, MessageKey, string])[];

type ShipKey = (typeof SHIP_FIELDS)[number][0];

function OrderPanel({
  eventId,
  retentionMonths,
  order,
  format,
  background,
  design,
}: {
  eventId: string;
  retentionMonths: number;
  order: PrintOrderView | null;
  format: CardFormat;
  background: CardBackground;
  design: { variant: CardVariant; name: string; date: string; text: string };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(startPrintOrderForm, { status: "idle" });
  const included = printQuote(0, retentionMonths, false).includedQuantity;
  const [quantity, setQuantity] = useState(String(included));
  // Câmpurile controlate rămân completate după o eroare (React golește formularele native).
  const [ship, setShip] = useState<Record<ShipKey, string>>({
    shipName: "",
    shipPhone: "",
    shipAddress: "",
    shipCity: "",
    shipCounty: "",
    shipPostalCode: "",
    shipNotes: "",
  });
  const qty = Math.min(PRINT_MAX_QUANTITY, Math.max(PRINT_MIN_QUANTITY, Math.round(Number(quantity) || 0)));
  const quote = printQuote(qty, retentionMonths, background === "crem");
  const fields = state.status === "error" ? state.fields : undefined;

  if (order !== null && (order.status === "paid" || order.status === "shipped" || order.status === "refund_due")) {
    return (
      <div className="flex flex-col gap-2" data-testid="print-order-status">
        <p role="status" className={ui.notice}>
          {order.status === "paid"
            ? t("card.order.status.paid", {
                quantity: order.quantity,
                format: t(`card.format.${order.format}`),
                background: t(`card.background.${order.background}`).toLowerCase(),
                days: PRINT_DELIVERY_WORKING_DAYS,
              })
            : order.status === "shipped"
              ? t("card.order.status.shipped", { date: formatDate(order.shippedAt ?? new Date()) })
              : t("card.order.status.refund_due")}
        </p>
        {order.status === "shipped" && order.tracking !== null && <p className={`${ui.data} text-sm`}>{t("card.order.tracking", { tracking: order.tracking })}</p>}
      </div>
    );
  }

  const rows: [string, number][] = [
    [t("card.price.shipping"), quote.shippingMinor],
    ...(quote.extraQuantity > 0
      ? ([[t("card.price.extra", { count: quote.extraQuantity, unit: formatMoney(PRINT_EXTRA_CARD_MINOR) }), quote.extraMinor]] as [string, number][])
      : []),
    ...(quote.creamMinor > 0 ? ([[t("card.price.cream", { count: qty, unit: formatMoney(PRINT_CREAM_CARD_MINOR) }), quote.creamMinor]] as [string, number][]) : []),
  ];

  return (
    <form action={action} className={ui.sheetForm}>
      <p className="leading-relaxed">
        {t("card.orderExplain", { shipping: formatMoney(quote.shippingMinor), included: String(included), days: PRINT_DELIVERY_WORKING_DAYS })}
      </p>
      {order?.status === "open" && <p className={ui.notice}>{t("card.order.status.open")}</p>}
      {order?.status === "failed" && <p className={ui.caution}>{t("card.order.status.failed")}</p>}
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="format" value={format} />
      <input type="hidden" name="background" value={background} />
      <input type="hidden" name="expectedAmountMinor" value={quote.amountMinor} />
      <input type="hidden" name="variant" value={design.variant} />
      <input type="hidden" name="cardName" value={design.name} />
      <input type="hidden" name="cardDate" value={design.date} />
      <input type="hidden" name="cardText" value={design.variant === "varstnici" ? "" : design.text} />

      <Field id="print-quantity" label={t("card.quantity")}>
        <input
          id="print-quantity"
          name="quantity"
          type="number"
          inputMode="numeric"
          min={PRINT_MIN_QUANTITY}
          max={PRINT_MAX_QUANTITY}
          required
          value={quantity}
          onChange={(e) => {
            setQuantity(e.target.value);
          }}
          aria-describedby="print-quantity-hint"
          className={`${ui.input} ${ui.data} max-w-40`}
        />
        <p id="print-quantity-hint" className={ui.hint}>
          {t("card.quantityHint", { included: String(included), extra: formatMoney(PRINT_EXTRA_CARD_MINOR) })}
        </p>
      </Field>

      <dl className="flex flex-col border-t border-ink" data-testid="print-quote">
        <div className="flex justify-between gap-4 border-b border-rule py-2 text-sm">
          <dt>{t("card.price.included")}</dt>
          <dd className={ui.data}>{Math.min(qty, included)}</dd>
        </div>
        {rows.map(([label, minor]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-rule py-2 text-sm">
            <dt>{label}</dt>
            <dd className={ui.data}>{formatMoney(minor)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-2 font-semibold">
          <dt>{t("card.price.total")}</dt>
          <dd className={ui.data} data-testid="print-total">
            {formatMoney(quote.amountMinor)}
          </dd>
        </div>
      </dl>

      <fieldset className="flex flex-col gap-4">
        <legend className={`${ui.label} mb-3 w-full border-b border-ink pb-2`}>{t("card.ship.title")}</legend>
        <p className={ui.hint}>{t("card.ship.onlyRomania")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {SHIP_FIELDS.map(([key, label, autoComplete]) => (
            <div key={key} className={key === "shipAddress" || key === "shipNotes" ? "sm:col-span-2" : ""}>
              <Field id={`print-${key}`} label={t(label)} error={fields?.[key]}>
                <input
                  id={`print-${key}`}
                  name={key}
                  value={ship[key]}
                  autoComplete={autoComplete}
                  required={key !== "shipNotes"}
                  maxLength={key === "shipAddress" || key === "shipNotes" ? 200 : 80}
                  {...(key === "shipPhone" && { type: "tel", inputMode: "tel" as const })}
                  {...(key === "shipPostalCode" && { inputMode: "numeric" as const, pattern: "[0-9]{6}" })}
                  aria-invalid={fields?.[key] !== undefined}
                  aria-describedby={fields?.[key] !== undefined ? `print-${key}-error` : undefined}
                  onChange={(e) => {
                    setShip((s) => ({ ...s, [key]: e.target.value }));
                  }}
                  className={ui.input}
                />
              </Field>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex items-start gap-3">
        <input id="print-ack" name="personalizedAck" type="checkbox" required className={`${ui.checkbox} mt-0.5`} />
        <label htmlFor="print-ack" className="leading-snug">
          {t("card.personalizedAck")}
        </label>
      </div>

      <SheetActions
        status={
          state.status === "error" && (
            <p role="alert" className={ui.fieldError}>
              {t(`errors.${state.error}`)}
            </p>
          )
        }
      >
        <button type="submit" disabled={pending || design.name.trim() === ""} className={ui.buttonPrimary}>
          {pending ? t("card.ordering") : t("card.order")}
        </button>
      </SheetActions>
    </form>
  );
}
