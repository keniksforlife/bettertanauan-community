import { h } from "preact";
import { windowStatus } from "./routes";
import community from "../data/community.json";
import {
  CalendarDays,
  ChevronRight,
  FileText,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { clock, nextEvent, useNow } from "./Schedule";
export function Highlights({ t: translate, show: show }) {
  const now = useNow();
  let event = nextEvent(now, translate),
    admissions = windowStatus(now) === "scheduled",
    date = (t) =>
      new Date(t).toLocaleDateString(translate("en-PH", "fil-PH"), {
        timeZone: "Asia/Manila",
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    row = (e, n, r, i, a) => (
      <button className="story" data-story={e} onClick={() => show(e)}>
        {h(n, {
          size: 21,
          "aria-hidden": true,
        })}
        <span>
          <b>{r}</b>
          {i}
          <small>{a}</small>
        </span>
        <ChevronRight size={18} aria-hidden={true} />
      </button>
    );
  return (
    <div className="stories">
      {event && (
        <button
          className="lead17"
          data-story="local/simbang-gabi"
          onClick={() => show("local/simbang-gabi")}
        >
          <span>
            <CalendarDays size={17} aria-hidden={true} />
            {event.name}
          </span>
          <b>
            {date(event.at)}
            {" · "}
            {clock(event.time)}
            {" PHT"}
          </b>
          <span>{event.places.join(" · ")}</span>
          {event.also.map((e) => (
            <span key={e.name}>
              {e.name}
              {" · "}
              {e.places.join(" · ")}
            </span>
          ))}
          <small>
            {translate(
              "Parish notices · Full schedule",
              "Anunsiyo ng mga parokya · Buong iskedyul",
            )}{" "}
            <ChevronRight size={16} aria-hidden={true} />
          </small>
        </button>
      )}
      {admissions &&
        row(
          "study",
          GraduationCap,
          translate("EVSU Tanauan admissions", "Pagpasok sa EVSU Tanauan"),
          translate(
            "Apply online for the first semester of 2027–28. Choose your campus and program carefully. You can’t change them after confirming.",
            "Mag-apply online para sa unang semestre ng 2027–28. Hindi na mapapalitan ang campus at programa kapag nakumpirma na.",
          ),
          "EVSU · " +
            translate("Closes ", "Hanggang ") +
            date(Date.parse(community.window.ends)) +
            " · 5:00 p.m. PHT",
        )}
      {row(
        "0803748046/officials",
        MapPin,
        translate("San Roque officials", "Mga opisyal ng San Roque"),
        translate(
          "Check the DILG directory and ask the barangay secretary who can sign your certificate.",
          "Tingnan ang direktoryo ng DILG at itanong sa kalihim ng barangay kung sino ang puwedeng lumagda sa sertipiko mo.",
        ),
        translate("Barangay directory", "Direktoryo ng barangay"),
      )}
      {!admissions &&
        row(
          "work",
          FileText,
          translate("First job in Tanauan?", "Unang trabaho sa Tanauan?"),
          translate(
            "Ask your barangay for free first-time jobseeker certification after six months of residency. Check who qualifies and which documents are covered.",
            "Anim na buwan ka na bang residente? Itanong sa barangay ang libreng sertipikasyon para sa unang trabaho at alamin kung sakop ka.",
          ),
          "DOLE · RA 11261 · 2019",
        )}
    </div>
  );
}
