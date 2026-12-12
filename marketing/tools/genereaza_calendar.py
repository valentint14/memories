#!/usr/bin/env python3
"""Generează marketing/05-calendar.md și marketing/calendar.csv din marketing/calendar.json.

`calendar.json` este sursa de adevăr. După orice modificare a lui, rulează:

    python3 marketing/tools/genereaza_calendar.py

Scriptul folosește doar biblioteca standard și verifică structura fiecărei postări.
"""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent
SURSA = DIR / "calendar.json"
MD = DIR / "05-calendar.md"
CSV = DIR / "calendar.csv"

PLATFORME = ("tiktok", "instagram", "facebook")
NUME_PLATFORMA = {"tiktok": "TikTok", "instagram": "Instagram", "facebook": "Facebook"}
PILONI = {
    "PB": "Problema",
    "PR": "Produsul",
    "ID": "Idei pentru eveniment",
    "IN": "Încredere",
    "PV": "Povești",
    "DV": "Divertisment",
    "OF": "Ofertă",
}
FAZE = {"lansare": "1. Lansare", "educatie": "2. Educație și dovadă", "conversie": "3. Conversie"}
STARI = {"planificat", "in_productie", "gata", "programat", "publicat", "blocat", "anulat"}
OBLIGATORII = (
    "id", "data", "zi", "ore", "stare", "pilon", "persona", "etapa", "titlu", "obiectiv", "format",
    "hook_ecran", "descriere", "hashtaguri", "cta", "linkuri", "materiale", "dependente",
)


def verifica(postari: list[dict]) -> None:
    erori = []
    for p in postari:
        for camp in OBLIGATORII:
            if camp not in p:
                erori.append(f"{p.get('id', '?')}: lipsește câmpul {camp}")
        if p.get("pilon") not in PILONI:
            erori.append(f"{p.get('id')}: pilon necunoscut {p.get('pilon')}")
        if p.get("stare") not in STARI:
            erori.append(f"{p.get('id')}: stare necunoscută {p.get('stare')}")
        for pl in PLATFORME:
            for camp in ("ore", "format", "descriere", "hashtaguri", "linkuri"):
                if pl not in p.get(camp, {}):
                    erori.append(f"{p.get('id')}: {camp} fără {pl}")
        if not p.get("script") and not p.get("slideuri"):
            erori.append(f"{p.get('id')}: nici script, nici slide-uri")
        if len(p.get("hashtaguri", {}).get("tiktok", [])) > 5:
            erori.append(f"{p.get('id')}: peste 5 hashtaguri pe TikTok")
        if len(p.get("hashtaguri", {}).get("facebook", [])) > 3:
            erori.append(f"{p.get('id')}: peste 3 hashtaguri pe Facebook")
    if erori:
        sys.exit("Erori în calendar.json:\n" + "\n".join(erori))


def lista(elemente: list[str]) -> str:
    return "\n".join(f"- {e}" for e in elemente) if elemente else "- —"


def bloc(text: str) -> str:
    return "\n".join("> " + rand if rand else ">" for rand in text.split("\n"))


def postare_md(p: dict) -> str:
    r = []
    r.append(f"### {p['id']} — {p['titlu']}")
    r.append("")
    ore = " · ".join(f"{NUME_PLATFORMA[pl]} {p['ore'][pl]}" for pl in PLATFORME)
    r.append(
        f"**{p['zi']}, {p['data']}** · {ore} · pilon **{PILONI[p['pilon']]}** · {p['persona']} · "
        f"{p['etapa']} · stare `{p['stare']}`"
    )
    r.append("")
    r.append(f"**Obiectiv:** {p['obiectiv']}")
    r.append("")
    r.append("| Platformă | Format |")
    r.append("| --- | --- |")
    for pl in PLATFORME:
        r.append(f"| {NUME_PLATFORMA[pl]} | {p['format'][pl]} |")
    r.append("")
    r.append(f"**Durată / volum:** {p.get('durata', '—')}")
    r.append("")
    r.append(f"**Hook pe ecran:** {p['hook_ecran']}")
    if p.get("hook_voce"):
        r.append("")
        r.append(f"**Hook spus:** {p['hook_voce']}")
    if p.get("script"):
        r.append("")
        r.append("**Script (cadru cu cadru):**")
        r.append("")
        r.append(lista(p["script"]))
    if p.get("slideuri"):
        r.append("")
        r.append("**Slide-uri:**")
        r.append("")
        r.append(lista(p["slideuri"]))
    for pl in PLATFORME:
        r.append("")
        r.append(f"**Descriere {NUME_PLATFORMA[pl]}:**")
        r.append("")
        r.append(bloc(p["descriere"][pl]))
        r.append("")
        r.append(f"Hashtaguri: {' '.join(p['hashtaguri'][pl]) or '—'}")
    r.append("")
    r.append(f"**CTA:** {p['cta']}")
    r.append("")
    r.append("**Linkuri (UTM):**")
    r.append("")
    for pl in PLATFORME:
        r.append(f"- {NUME_PLATFORMA[pl]}: `{p['linkuri'][pl]}`")
    r.append("")
    r.append("**Materiale necesare:**")
    r.append("")
    r.append(lista(p["materiale"]))
    r.append("")
    r.append("**Dependențe / blocaje:**")
    r.append("")
    r.append(lista(p["dependente"]))
    r.append("")
    r.append(f"**Fapte folosite (01 §3):** {', '.join(p.get('fapte_folosite', [])) or '—'}")
    r.append("")
    r.append(f"**KPI principal:** {p.get('kpi_principal', '—')}")
    if p.get("varianta_test"):
        r.append("")
        r.append(f"**Test A/B:** {p['varianta_test']}")
    if p.get("note"):
        r.append("")
        r.append(f"**Note:** {p['note']}")
    if p.get("materiale_produse"):
        m = p["materiale_produse"]
        r.append("")
        r.append(f"**Materiale produse:** [`{m['dosar']}`]({m['dosar'].removeprefix('marketing/')}) — fișa de publicare: [`README.md`]({m['fisa'].removeprefix('marketing/')})")
        for pl in PLATFORME:
            if m.get(pl):
                r.append(f"- {NUME_PLATFORMA[pl]}: " + ", ".join(f"`{f}`" for f in m[pl]))
        if m.get("sablon"):
            r.append("- Șablon: " + ", ".join(f"`{f}`" for f in m["sablon"]))
        if m.get("de_facut_la_publicare"):
            r.append("- De făcut la publicare: " + "; ".join(m["de_facut_la_publicare"]))
    r.append("")
    return "\n".join(r)


def scrie_md(date: dict) -> None:
    postari = date["postari"]
    r = [
        "# 05 — Calendarul postărilor (13 săptămâni, 39 de postări)",
        "",
        "<!-- Fișier generat din calendar.json de tools/genereaza_calendar.py. Nu-l edita manual. -->",
        "",
        f"Fus orar: **{date['fus_orar']}**. Ritm: **marți, joi, duminică**, pe TikTok, Instagram și "
        "Facebook (un concept, trei execuții native). Orele implicite: marți/joi TikTok 19:00, "
        "Instagram 19:30, Facebook 20:00; duminică TikTok 20:00, Instagram 20:30, Facebook 11:00. "
        "`{{LINK}}` din descrierile Facebook se înlocuiește cu linkul UTM al postării; "
        "`{{COD_PLATFORMA}}` cu codul platformei (`{{COD_TIKTOK}}` / `{{COD_INSTAGRAM}}` / `{{COD_FACEBOOK}}`).",
        "",
        "## Privire de ansamblu",
        "",
        "| ID | Săpt. | Data | Zi | Faza | Pilon | Persona | Etapa | Titlu |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for p in postari:
        r.append(
            f"| [{p['id']}](#{p['id'].lower()}) | {p['saptamana']} | {p['data']} | {p['zi']} | "
            f"{FAZE[p['faza']]} | {PILONI[p['pilon']]} | {p['persona']} | {p['etapa']} | {p['titlu']} |"
        )
    r.append("")
    numar = {}
    for p in postari:
        numar[p["pilon"]] = numar.get(p["pilon"], 0) + 1
    r.append("Distribuția pe piloni: " + ", ".join(f"{PILONI[k]} {v}" for k, v in sorted(numar.items(), key=lambda x: -x[1])) + ".")
    r.append("")
    faza_curenta = None
    for p in postari:
        if p["faza"] != faza_curenta:
            faza_curenta = p["faza"]
            r.append(f"## Faza {FAZE[faza_curenta]}")
            r.append("")
        r.append(f'<a id="{p["id"].lower()}"></a>')
        r.append("")
        r.append(postare_md(p))
    MD.write_text("\n".join(r).rstrip() + "\n", encoding="utf-8")


def scrie_csv(date: dict) -> None:
    coloane = [
        "id", "saptamana", "faza", "data", "zi", "ora_tiktok", "ora_instagram", "ora_facebook", "stare",
        "pilon", "persona", "etapa", "titlu", "format_tiktok", "format_instagram", "format_facebook",
        "durata", "hook_ecran", "hook_voce", "script", "slideuri", "descriere_tiktok",
        "descriere_instagram", "descriere_facebook", "hashtaguri_tiktok", "hashtaguri_instagram",
        "hashtaguri_facebook", "cta", "link_tiktok", "link_instagram", "link_facebook", "materiale",
        "dependente", "fapte_folosite", "kpi_principal", "varianta_test", "note",
    ]
    with CSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(coloane)
        for p in date["postari"]:
            w.writerow([
                p["id"], p["saptamana"], p["faza"], p["data"], p["zi"],
                p["ore"]["tiktok"], p["ore"]["instagram"], p["ore"]["facebook"], p["stare"],
                p["pilon"], p["persona"], p["etapa"], p["titlu"],
                p["format"]["tiktok"], p["format"]["instagram"], p["format"]["facebook"],
                p.get("durata", ""), p["hook_ecran"], p.get("hook_voce", ""),
                " | ".join(p.get("script", [])), " | ".join(p.get("slideuri", [])),
                p["descriere"]["tiktok"], p["descriere"]["instagram"], p["descriere"]["facebook"],
                " ".join(p["hashtaguri"]["tiktok"]), " ".join(p["hashtaguri"]["instagram"]),
                " ".join(p["hashtaguri"]["facebook"]), p["cta"],
                p["linkuri"]["tiktok"], p["linkuri"]["instagram"], p["linkuri"]["facebook"],
                " | ".join(p["materiale"]), " | ".join(p["dependente"]),
                " ".join(p.get("fapte_folosite", [])), p.get("kpi_principal", ""),
                p.get("varianta_test", ""), p.get("note", ""),
            ])


def main() -> None:
    date = json.loads(SURSA.read_text(encoding="utf-8"))
    verifica(date["postari"])
    scrie_md(date)
    scrie_csv(date)
    print(f"{len(date['postari'])} postări → {MD.name}, {CSV.name}")


if __name__ == "__main__":
    main()
