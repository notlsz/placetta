import { useApp } from "../ctx";
import { useEvidence } from "../evidence";
import type { Store } from "../model";
import { openingPath } from "../smart";
import { daysFromNow, fmtDay } from "../time";
import { airportFor, flightsUrl, hotelsUrl, nightsFor } from "./trip";
import "./getting.css";

/* On a store's page: getting there. The nights are the ones that matter (the inspection an agency has booked, else the
   opening), the airport is the store's own, and each link opens placetta.com/trip/ with all of it filled in. */
export function Getting({ s }: { s: Store }) {
  const { lang, ws, b } = useApp(), ev = useEvidence(), zh = lang === "zh", today = daysFromNow(0), address = (s.address ?? "").trim(); if (address.length < 7) return null;
  const n = nightsFor(ws, s, today, openingPath(s, ws, today, ev).landing ?? s.plannedOpen), air = airportFor(address), days = zh ? `${fmtDay(n.from, lang)}至${fmtDay(n.to, lang)}` : `${fmtDay(n.from, lang)} to ${fmtDay(n.to, lang)}`;
  const why = n.why === "inspection" && n.what ? (zh ? `${b(n.what)}在 ${fmtDay(n.on!, lang)}` : `${b(n.what)} on ${fmtDay(n.on!, lang)}`) : n.why === "opening" ? (zh ? `预计 ${fmtDay(n.on!, lang)}前后开业` : `Opening around ${fmtDay(n.on!, lang)}`) : zh ? "没有排定的检查" : "Nothing is booked there yet";
  return (
    <section className="sec getting">
      <div className="sec-h"><h2>{zh ? "到店行程" : "Getting there"}</h2><span className="ts-acts">
        <a className="pill quiet sm" href={hotelsUrl(address, n.from, n.to)} target="_blank" rel="noopener" data-track="store_hotels">{zh ? "看酒店" : "See rooms"}</a>
        {air && <a className="pill quiet sm" href={flightsUrl(air, n.from, n.to)} target="_blank" rel="noopener" data-track="store_flights">{zh ? "看机票" : "See flights"}</a>}
      </span></div>
      <p className="sec-sub">{zh ? `${why}，${days}住在门店附近。` : `${why}. A room near the store from ${days}.`}</p>
    </section>
  );
}
