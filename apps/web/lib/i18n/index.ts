import { APP_TIME_ZONE } from "@memories/shared";
import { ro, type PluralMessage } from "./messages/ro";

type Dictionary = typeof ro;
export type MessageKey = { [K in keyof Dictionary]: Dictionary[K] extends string ? K : never }[keyof Dictionary];
export type PluralKey = { [K in keyof Dictionary]: Dictionary[K] extends PluralMessage ? K : never }[keyof Dictionary];
type Params = Record<string, string | number>;

const LOCALE = "ro-RO";
const pluralRules = new Intl.PluralRules("ro");

function interpolate(template: string, params: Params | undefined): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export function t(key: MessageKey, params?: Params): string {
  return interpolate(ro[key], params);
}

export function tp(key: PluralKey, count: number, params?: Params): string {
  const forms: PluralMessage = ro[key];
  const category = pluralRules.select(count);
  const template = category === "one" ? forms.one : category === "few" ? forms.few : forms.other;
  return interpolate(template, { ...params, count });
}

const moneyFormat = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "RON" });
export function formatMoney(minor: number): string {
  return moneyFormat.format(minor / 100);
}

const leiWhole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const leiCents = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Prețurile afișate vizitatorilor, cum se scriu în text: „199 lei”, „0,50 lei”, „1.299 lei”. */
export function formatLei(minor: number): string {
  return `${(minor % 100 === 0 ? leiWhole : leiCents).format(minor / 100)} lei`;
}

const dateFormat = new Intl.DateTimeFormat(LOCALE, { timeZone: APP_TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat(LOCALE, { timeZone: APP_TIME_ZONE, hour: "2-digit", minute: "2-digit" });

export function formatDate(value: Date | string): string {
  return dateFormat.format(new Date(value));
}

export function formatTime(value: Date | string): string {
  return timeFormat.format(new Date(value));
}

export function formatDateTime(value: Date | string): string {
  const date = new Date(value);
  return `${dateFormat.format(date)}, ${timeFormat.format(date)}`;
}

const shortDateFormat = new Intl.DateTimeFormat(LOCALE, { timeZone: APP_TIME_ZONE, day: "2-digit", month: "2-digit", year: "numeric" });
const dayMonthFormat = new Intl.DateTimeFormat(LOCALE, { timeZone: APP_TIME_ZONE, day: "2-digit", month: "2-digit" });

/** Data scurtă, pentru rândurile compacte: „08.11.2026”. */
export function formatDateShort(value: Date | string): string {
  return shortDateFormat.format(new Date(value));
}

/** Ziua, luna și ora, pentru momente recente: „29.09, 06:15”. */
export function formatDayMonthTime(value: Date | string): string {
  const date = new Date(value);
  return `${dayMonthFormat.format(date)}, ${timeFormat.format(date)}`;
}

export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"] as const;
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
  return `${rounded} ${units[unit] ?? "B"}`;
}
