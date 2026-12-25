import { useState, useEffect } from "preact/hooks";
import { Fragment, h } from "preact";
import { formatDate } from "./guide";
import {
  villages,
  ids,
  villageHash,
  registrationStatus,
  windowStatus,
} from "./routes";
import { schools } from "./local";
import { chapels } from "./chapels";
import community from "../data/community.json";
import guide from "../data/guide.json";
import {
  Accessibility,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  Contact,
  Droplets,
  FilePenLine,
  GraduationCap,
  HandHeart,
  HeartPulse,
  IdCard,
  Mail,
  MapPin,
  Phone,
  Recycle,
  Store,
  Users,
  Vote,
  Zap,
} from "lucide-react";
import { Officers } from "./Officers";
import { ChapelLink } from "./ChapelGuide";
import {
  SanRoquePage,
  Jobseeker,
  MunicipalAid,
  BusinessPermit,
} from "./Feature";
import { detailed, Neighborhood } from "./Neighborhood";
import { Clinic, NextSteps, Population } from "./Details";
export const glyphs = [
  IdCard,
  FilePenLine,
  HandHeart,
  BriefcaseBusiness,
  Droplets,
  Zap,
  GraduationCap,
  Store,
  HeartPulse,
  Users,
  Accessibility,
  Contact,
  Mail,
  Vote,
  Droplets,
  Recycle,
  Phone,
];

export const source = (e) => community.sources[e];

/** @param {{id:string,page?:number,label?:string}} props */
export function Citation({ id, page = undefined, label = undefined }) {
  let r = source(id);
  return (
    <a
      className="source3"
      target="_blank"
      rel="noreferrer"
      href={r.url + (page ? "#page=" + page : "")}
      lang={label ? void 0 : "en"}
    >
      {label ?? r.title}
      {page ? " · p. " + page : ""} <ArrowUpRight size={15} />
    </a>
  );
}

export function Tasks({
  t: translate,
  show: show,
  lang: lang,
  subset = ids,
  compact = false,
}) {
  return (
    <div className={compact ? "taskList" : "tasks"}>
      {subset.map((r) => {
        let a = community.cards.find((e) => e.id === r),
          o = guide.records.find((e) => e.id === r),
          s = glyphs[ids.indexOf(r)] ?? BookOpen,
          c = a?.topic[lang] ?? o.topic[lang];
        return (
          <button
            className={"task " + (compact ? "match" : "")}
            data-task={r}
            onClick={() => show(r)}
            key={r}
          >
            <span className={"glyph tone" + ids.indexOf(r)}>
              {h(s, {
                size: 21,
              })}
            </span>
            <span>
              <b>{c}</b>
              <small>
                {r.startsWith("water")
                  ? translate("Your address", "Tirahan mo")
                  : (a?.provider ?? "PSA • Tacloban")}{" "}
                ·{" "}
                {a && !["health", "senior", "national"].includes(r)
                  ? translate("Referral", "Sanggunian")
                  : translate("Guide", "Gabay")}
              </small>
            </span>
            <ChevronRight size={16} />
          </button>
        );
      })}
    </div>
  );
}

export function DirectoryBanner({ t: translate, show: show }) {
  return (
    <button className="directory" onClick={() => show("barangays")}>
      <MapPin />
      <span>
        <b>{translate("Barangays & schools", "Barangay at paaralan")}</b>
        <small>
          {translate(
            "54 barangays · 26 linked schools",
            "54 barangay · 26 na kaugnay na paaralan",
          )}
        </small>
      </span>
      <ChevronRight />
    </button>
  );
}

export function Intake({ t: translate, lang: lang }) {
  let [n, r] = useState(() => Date.now());
  useEffect(() => {
    let e = () => r(Date.now()),
      t = [community.window.starts, community.window.ends]
        .map(Date.parse)
        .find((e) => e > n),
      i = t
        ? setTimeout(e, Math.min(864e5, Math.max(5, t - Date.now())))
        : void 0;
    return (
      document.addEventListener("visibilitychange", e),
      () => {
        (clearTimeout(i), document.removeEventListener("visibilitychange", e));
      }
    );
  }, [n]);
  let i = (e) =>
      new Intl.DateTimeFormat(lang === "en" ? "en-PH" : "fil-PH", {
        timeZone: community.window.zone,
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(e)),
    a = windowStatus(n);
  return (
    <div className="notice" role="status" data-window={a}>
      <b>
        {a === "ended"
          ? translate(
              "This application period has ended",
              "Tapos na ang panahong ito ng aplikasyon",
            )
          : a === "upcoming"
            ? translate(
                "Upcoming application period",
                "Paparating na panahon ng aplikasyon",
              )
            : translate(
                "Published application period",
                "Nakalathalang panahon ng aplikasyon",
              )}
      </b>
      <p>
        {i(community.window.starts)}
        {" – "}
        {i(community.window.ends)}
        {" ("}
        {translate("Manila time", "oras sa Maynila")})
      </p>
      <p>
        {translate(
          "Check EVSU for changes or a new intake.",
          "Tingnan sa EVSU ang mga pagbabago o susunod na iskedyul.",
        )}
      </p>
    </div>
  );
}

export function ElectionOffice({ t: translate, lang: lang }) {
  return (
    <div className="notice electionOffice">
      <h3>
        {translate(
          "Office of the Election Officer",
          "Tanggapan ng Opisyal ng Halalan",
        )}
      </h3>
      <p lang="en">{community.election.address}</p>
      <a href={"mailto:" + community.election.email}>
        {community.election.email}
      </a>
      <p className="fine">
        {translate("Directory updated", "Na-update ang direktoryo noong")}{" "}
        {formatDate(community.sources.oeo.published, lang === "fil")}
        {" ·"} {translate("Checked", "Sinuri")}{" "}
        {formatDate(community.sources.oeo.checked, lang === "fil")}
      </p>
      <Citation id="oeo" />
      <p className="fine">
        {translate(
          "Local hours and filing venue unconfirmed. Ask about the date, location and documents for your case. Send no ID by email.",
          "Hindi pa tiyak ang oras at lugar ng paghahain. Itanong ang petsa, lugar at mga dokumentong kailangan sa inyong sitwasyon. Huwag magpadala ng ID sa email.",
        )}
      </p>
    </div>
  );
}

export function VoterWindow({ t: translate, lang: lang }) {
  let [n, r] = useState(() => registrationStatus(Date.now()));
  useEffect(() => {
    let e = () => r(registrationStatus(Date.now())),
      t = setInterval(e, 1e3);
    return (
      document.addEventListener("visibilitychange", e),
      () => {
        (clearInterval(t), document.removeEventListener("visibilitychange", e));
      }
    );
  }, []);
  let i = community.election,
    a = (e) => formatDate(e, lang === "fil");
  return (
    <section data-registration={n}>
      <h3>
        {translate("National filing period", "Pambansang panahon ng paghahain")}
      </h3>
      <p>
        {a(i.starts)}
        {" – "}
        {a(i.through)}
        {" ·"} {translate("Philippine time", "oras sa Pilipinas")}
      </p>
      <p role="status">
        <strong>
          {n === "ended"
            ? translate(
                "This period has ended. Ask COMELEC for the next schedule.",
                "Tapos na ang panahong ito. Itanong sa COMELEC ang susunod na iskedyul.",
              )
            : n === "excluded"
              ? translate(
                  "Today is excluded from this schedule.",
                  "Walang pagtanggap sa araw na ito ayon sa iskedyul.",
                )
              : n === "upcoming"
                ? translate(
                    "This published period has not started.",
                    "Hindi pa nagsisimula ang nakatalang panahon.",
                  )
                : translate(
                    "Confirm your visit first. This date range does not guarantee service today.",
                    "Tiyakin muna bago pumunta. Hindi garantisado ang serbisyo ngayong araw.",
                  )}
        </strong>
      </p>
      {n !== "ended" && (
        <Fragment>
          <p>
            {translate(
              "No applications on these dates under Section 3",
              "Walang pagtanggap ng aplikasyon sa mga petsang ito ayon sa Seksyon 3",
            )}
          </p>
          <ul>
            {[...new Set(i.excluded.map((e) => e.slice(0, 7)))].map((e) => (
              <li key={e}>
                {i.excluded
                  .filter((t) => t.startsWith(e))
                  .map(a)
                  .join(" · ")}
              </li>
            ))}
          </ul>
        </Fragment>
      )}
      <p>
        {translate(
          "Published workweeks differ. Confirm any changes for holidays, election board hearings or a different venue directly with COMELEC.",
          "Magkaiba ang mga nakalathalang araw ng trabaho. Tiyakin mismo sa COMELEC ang mga pagbabago dahil sa pista opisyal, pagdinig ng lupon o paglipat ng lugar.",
        )}
      </p>
      <Citation id="voteRules" />
    </section>
  );
}

export function WaterHelp({ t: translate, show: show }) {
  return (
    <Fragment>
      <h3>{translate("Leak or no water", "May tagas o walang tubig")}</h3>
      <ol>
        <li>
          {translate(
            "Check the provider’s latest notices. Keep clear of damaged pipes and leave repairs to the provider.",
            "Tingnan ang mga bagong abiso ng tagapagbigay ng serbisyo. Lumayo sa sirang tubo at ipaubaya sa kanila ang pagkukumpuni.",
          )}
        </li>
        <li>
          {translate(
            "Use the official service channel on your bill. Tell the provider where and when the problem started. Keep your account details private and ask for a reference number.",
            "Gamitin ang opisyal na kontak sa bill. Sabihin kung saan at kailan nagsimula ang problema. Ingatan ang detalye ng account at humingi ng reference number.",
          )}
        </li>
      </ol>
      <h3>{translate("New connection", "Bagong koneksiyon")}</h3>
      <p>
        {translate(
          "Ask the provider to check your address first. Request the current application steps, inspection process, documents and written cost estimate before paying.",
          "Ipasuri muna kung sakop ang inyong address. Itanong ang kasalukuyang proseso ng aplikasyon, inspeksiyon at mga dokumento. Humingi ng nakasulat na tantiya ng gastos bago magbayad.",
        )}
      </p>
      <p className="fine">
        {translate(
          "For LMWD, see section 1 for new service and section 7 for complaints.",
          "Para sa LMWD, tingnan ang seksyon 1 para sa bagong koneksiyon at seksyon 7 para sa reklamo.",
        )}
      </p>
      <button className="inline" onClick={() => show("water")}>
        {translate(
          "Check your water provider",
          "Alamin ang tagapagbigay ng tubig",
        )}{" "}
        <ChevronRight size={16} />
      </button>
    </Fragment>
  );
}

export function EmergencyLine({ t: translate }) {
  return (
    <div className="emergencyLine">
      <strong>{translate("Emergency?", "Emerhensiya?")}</strong>
      <a href="tel:911">
        <Phone size={17} aria-hidden="true" />
        {translate("Call 911", "Tumawag sa 911")}
      </a>
    </div>
  );
}

export function Planning({ t: translate }) {
  return (
    <section className="planning">
      <h3>{translate("Planning ahead only", "Para lamang sa paghahanda")}</h3>
      <p>
        {translate(
          "HazardHunterPH provides an indicative assessment for a point you select on its map. Use it before an emergency. Choose the exact location on the external GeoRiskPH site.",
          "Paunang pagtataya ng panganib ang ibinibigay ng HazardHunterPH para sa pipiliin mong punto sa mapa. Gamitin ito bago ang emerhensiya. Piliin ang eksaktong lugar sa hiwalay na site ng GeoRiskPH.",
        )}
      </p>
      <p className="fine">
        {translate(
          "This guide does not request or pass your location to the map.",
          "Hindi hinihingi o ipinapasa ng gabay na ito ang lokasyon mo sa mapa.",
        )}
      </p>
      <Citation
        id="planning"
        label={translate(
          "Open HazardHunterPH for planning",
          "Buksan ang HazardHunterPH para sa paghahanda",
        )}
      />
    </section>
  );
}

export function WasteHelp({ t: translate, previous: previous }) {
  let [n, r] = useState(
      () => villages.find((e) => e.code === previous)?.code ?? "",
    ),
    i = villages.find((e) => e.code === n);
  return (
    <section className="wasteHelp">
      <h3>
        {translate(
          "What to ask your barangay",
          "Ano ang itatanong sa barangay",
        )}
      </h3>
      <label className="areaPicker">
        {translate(
          "Choose a barangay for the question",
          "Pumili ng barangay para sa tanong",
        )}
        <select value={n} onChange={(e) => r(e.currentTarget.value)}>
          <option value="">
            {translate("Any barangay", "Alinmang barangay")}
          </option>
          {villages.map((e) => (
            <option value={e.code} key={e.code}>
              {e.name}
            </option>
          ))}
        </select>
      </label>
      <div className="notice" role="status">
        <b>
          {i
            ? "Barangay " + i.name
            : translate("Your barangay", "Inyong barangay")}
        </b>
        <p>
          {translate(
            "Which days and times are confirmed for our street? What kinds of waste are accepted on each day, and where is our pickup point?",
            "Anong mga araw at oras ang kumpirmado sa aming kalye? Anong uri ng basura ang tinatanggap sa bawat araw at saan ang lugar ng koleksiyon?",
          )}
        </p>
        <small>
          {translate(
            "Question only. No message is sent.",
            "Tanong lamang. Walang ipinapadalang mensahe.",
          )}
        </small>
      </div>
      <h3>{translate("Before setting waste out", "Bago ilabas ang basura")}</h3>
      <p>
        {translate(
          "Separate waste at home. Check the latest local instructions for sorting and any schedule changes before putting it out.",
          "Paghiwa-hiwalayin ang basura sa bahay. Tingnan ang pinakabagong tagubilin sa pagbubukod at anumang pagbabago sa iskedyul bago ito ilabas.",
        )}
      </p>
    </section>
  );
}

export function Referral({
  previous: previous,
  card: card,
  t: translate,
  show: show,
  lang: lang,
  correct: correct,
}) {
  return (
    <Fragment>
      <div className="fine">
        {card.id === "water-help"
          ? translate("Water service", "Serbisyo sa tubig")
          : card.provider}{" "}
        ·{" "}
        {card.id === "help"
          ? translate("Two options", "Dalawang opsyon")
          : translate("Provider link", "Link sa tagapagbigay")}{" "}
        {"· "}
        {translate("Checked", "Sinuri")}{" "}
        {formatDate(source(card.refs[0]).checked, lang === "fil")}
      </div>
      {card.id === "help" ? (
        <Fragment>
          <section className="localAid">
            <h3>
              {translate(
                "Municipal help · Tanauan",
                "Tulong mula sa munisipyo ng Tanauan",
              )}
            </h3>
            <p>{card.summary[lang]}</p>
            <details className="tips aid16">
              <summary>
                {translate(
                  "MSWDO documents by type of aid",
                  "Mga dokumento sa MSWDO ayon sa uri ng tulong",
                )}
              </summary>
              <MunicipalAid t={translate} />
            </details>
          </section>
          <h3>
            {translate(
              "National help · DSWD Field Office VIII",
              "Pambansang tulong · DSWD Field Office VIII",
            )}
          </h3>
          <p>
            {translate(
              "For the DSWD crisis assistance program (AICS), choose the type of help you need, such as a hospital bill, burial or transport. Ask DSWD where to apply and confirm the current documents and rules for representatives.",
              "Para sa programang AICS ng DSWD, piliin ang uri ng tulong gaya ng bayarin sa ospital, libing o pamasahe. Itanong sa DSWD kung saan mag-aaplay at tiyakin ang mga dokumento at tuntunin para sa kinatawan.",
            )}
          </p>
        </Fragment>
      ) : (
        <p>{card.summary[lang]}</p>
      )}
      {card.id === "waste" && <WasteHelp t={translate} previous={previous} />}
      {card.id === "voter" && (
        <Fragment>
          <ElectionOffice t={translate} lang={lang} />
          <VoterWindow t={translate} lang={lang} />
        </Fragment>
      )}
      {card.id === "water-help" && <WaterHelp t={translate} show={show} />}
      {card.id === "study" && (
        <Fragment>
          <p>
            {translate(
              "Select Tanauan and your program before confirming. You can’t change either afterward. Check your email for the in-person exam.",
              "Piliin ang Tanauan at ang programa bago kumpirmahin. Hindi na mababago ang dalawa. Tingnan ang email para sa personal na pagsusulit.",
            )}
          </p>
          <Citation id="program" />
          <p>
            {translate(
              "Tanauan admissions inquiries",
              "Mga tanong sa aplikasyon sa Tanauan",
            )}{" "}
            · tc.guidance@evsu.edu.ph
          </p>
        </Fragment>
      )}{" "}
      {card.id === "study" && <Intake t={translate} lang={lang} />}
      {card.id === "help" && (
        <section className="dswd16">
          <h4>
            {translate("DSWD • Hospital bill", "DSWD • Bayarin sa ospital")}
          </h4>
          <p>
            {translate(
              "Prepare a medical abstract or certificate, an updated hospital bill and a valid ID. Ask DSWD how many copies to bring and what a representative needs. Get a barangay certification only if requested.",
              "Ihanda ang medical abstract o sertipiko, pinakabagong bill sa ospital at balidong ID. Itanong sa DSWD ang dami ng kopya at kailangan ng kinatawan. Kumuha lang ng sertipikasyon sa barangay kung hihingin.",
            )}
          </p>
        </section>
      )}
      {card.id === "business" && <BusinessPermit t={translate} />}
      {card.id === "register" && (
        <p>
          {translate(
            "For an unregistered birth in Tanauan, Leyte, ask the Municipal Civil Registrar. A baptismal record or barangay certificate cannot replace civil registration.",
            "Kung hindi pa nakarehistro ang kapanganakan sa Tanauan, Leyte, lumapit sa Municipal Civil Registrar. Hindi sapat ang tala ng binyag o sertipiko ng barangay bilang kapalit ng rehistro.",
          )}
        </p>
      )}
      <div className="routeAction">
        <Citation id={card.refs[0]} label={card.action[lang]} />
      </div>
      {card.id === "emergency" && <Planning t={translate} />}
      {card.id === "work" && (
        <Fragment>
          <h3>
            {translate(
              "Applying for your first job",
              "Unang paghahanap ng trabaho",
            )}
          </h3>
          <Jobseeker t={translate} />
        </Fragment>
      )}
      <NextSteps id={card.id} t={translate} />
      <p className="note">{card.note[lang]}</p>
      {card.id === "work" && (
        <p className="fine">
          {translate(
            "PhilJobNet may be unavailable. Check the portal for current job openings and search options.",
            "Maaaring hindi mabuksan ang PhilJobNet. Tingnan sa portal ang mga bakanteng trabaho at paraan ng paghahanap.",
          )}
        </p>
      )}
      {card.id === "register" && (
        <button className="inline" onClick={() => show("birth")}>
          {translate("Get a PSA copy", "Kumuha ng kopya mula sa PSA")}{" "}
          <ChevronRight size={16} />
        </button>
      )}
      <h3>{translate("Sources & scope", "Sanggunian at saklaw")}</h3>
      {card.refs.map((e) => (
        <div key={e}>
          <Citation id={e} />
          {source(e).published && (
            <small>
              {" "}
              {"· "}
              {formatDate(source(e).published, lang === "fil")}
            </small>
          )}
        </div>
      ))}
      <p className="fine">
        {translate(
          "External links. No application or payment here. Separate office confirmation pending.",
          "Mga link sa labas. Walang aplikasyon o bayad dito. Hinihintay pa ang kumpirmasyon ng opisina.",
        )}
      </p>
      <button className="inline" onClick={() => correct(card.id)}>
        {translate("Suggest an edit", "Magmungkahi")}
      </button>
    </Fragment>
  );
}

export function Profile({
  part: part,
  jump: jump,
  b: b,
  t: translate,
  show: show,
  lang: lang,
  correct: correct,
}) {
  let school = community.schools.find((e) => e.code === b.code),
    schoolPanel = (
      <Fragment>
        {" "}
        {school && (
          <section className="school">
            <div className="schoolKicker">
              <GraduationCap size={18} aria-hidden="true" />
              {translate("School reference", "Tala ng paaralan")}
            </div>
            <h3 lang="en">{school.name}</h3>
            <button
              className="link3"
              onClick={() => show("local/school/" + school.id)}
            >
              {translate("View school record", "Tingnan ang tala ng paaralan")}
              <ChevronRight size={16} />
            </button>
            <p className="schoolID">
              {"DepEd ID · "}
              <code>{school.id}</code>
            </p>
            <p className="fine">
              {translate(
                "Name and ID checked",
                "Sinuri ang pangalan at ID noong",
              )}{" "}
              {formatDate(source(school.ref).checked, lang === "fil")}
              <br />
              <Citation id={school.ref} />
            </p>
            <p className="fine">
              {translate(
                "Barangay matched by name in the May 2025 record.",
                "Itinugma ang barangay sa pangalan sa tala noong Mayo 2025.",
              )}{" "}
              <Citation
                id="venues"
                page={b.venues[0].page}
                label="COMELEC · PDF"
              />
            </p>
            <p className="fine">
              <strong>
                {translate(
                  "Contacts and hours unverified.",
                  "Hindi pa tiyak ang kontak at oras.",
                )}
              </strong>{" "}
              {translate(
                "Confirm enrollment, grade levels and school assignment with DepEd. Do not use for voting or evacuation.",
                "Tiyakin sa DepEd ang pagpapatala, mga baitang at nakatalagang paaralan. Huwag gamitin para sa pagboto o paglikas.",
              )}
            </p>
          </section>
        )}
      </Fragment>
    ),
    pickupPanel = (
      <Fragment>
        {" "}
        <h3>
          {translate(
            "Places in the May 2025 record",
            "Mga lugar sa tala noong Mayo 2025",
          )}
        </h3>
        <p className="fine">
          {translate(
            "Historical COMELEC test venues only. Do not use for current voting, evacuation, school assignments or hall services.",
            "Lumang tala ng lugar ng pagsusuri ng COMELEC. Huwag gamitin sa pagboto, paglikas, pagtukoy ng paaralan o serbisyo ng barangay hall.",
          )}
        </p>
        {b.venues.map((e) => (
          <div className="venue" key={e.name}>
            <b lang="en">{e.name}</b>
            <Citation id="venues" page={e.page} label="COMELEC · PDF" />
          </div>
        ))}
      </Fragment>
    ),
    venuesPanel = (
      <Fragment>
        {" "}
        <section className="pickup">
          <h3>
            <Recycle size={20} aria-hidden="true" />{" "}
            {translate("Waste collection", "Koleksiyon ng basura")}
            {" · "}
            {b.name}
          </h3>
          <p>
            {translate(
              "Check the latest barangay notice or ask the barangay or MENRO for the current day, time, kinds of waste and pickup point. Schedule unverified.",
              "Tingnan ang pinakabagong abiso ng barangay o itanong sa barangay o MENRO ang araw, oras, uri ng basura at lugar ng koleksiyon. Hindi pa tiyak ang iskedyul.",
            )}
          </p>
          <button className="link3" onClick={() => show("waste")}>
            {translate(
              "What to ask and how to sort",
              "Mga tanong at pagbubukod",
            )}{" "}
            <ChevronRight size={16} />
          </button>
          <div className="fine">
            <Citation
              id="packet"
              label={translate(
                "Local record · 2024 (PDF)",
                "Lokal na tala · 2024 (PDF)",
              )}
            />
          </div>
        </section>
      </Fragment>
    ),
    compare = (
      <Fragment>
        {" "}
        <div className="editProfile">
          <button className="inline" onClick={() => correct(b.code)}>
            <FilePenLine size={17} />
            {translate("Suggest an edit", "Magmungkahi")}
            {" · "}
            {b.name}
          </button>
          <a className="permalink" href={villageHash(b.code)}>
            {translate("Profile link", "Link ng barangay")}
          </a>
          <button className="link3" onClick={() => show("barangays")}>
            {translate("All barangays", "Lahat ng barangay")}
          </button>
        </div>
        <p className="fine">
          {translate(
            "Suggested edits stay on this device. Nothing is sent.",
            "Dito lang sa device na ito ang mungkahing pagbabago. Walang ipapadala.",
          )}{" "}
          · PSA{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY 4.0
          </a>
        </p>
      </Fragment>
    );
  if (b.code === "0803748046")
    return (
      <SanRoquePage
        t={translate}
        show={show}
        jump={jump}
        part={part}
        population={b.population}
        school={schoolPanel}
        pickup={
          <Fragment>
            {venuesPanel}
            <details className="otherServices">
              <summary>
                {translate(
                  "More services for residents",
                  "Iba pang serbisyo para sa mga residente",
                )}
              </summary>
              <Tasks
                t={translate}
                lang={lang}
                show={show}
                compact={true}
                subset={[
                  "health",
                  "register",
                  "power",
                  "water-help",
                  "voter",
                  "emergency",
                ]}
              />
            </details>
          </Fragment>
        }
        compare={<Population code={b.code} t={translate} />}
        venues={pickupPanel}
        edit={compare}
      />
    );
  if (detailed(b.code))
    return (
      <Neighborhood
        t={translate}
        show={show}
        jump={jump}
        part={part}
        id={b.code}
        name={b.name}
        population={b.population}
        category={b.category}
        edit={compare}
        pickup={venuesPanel}
        venues={pickupPanel}
        school={schoolPanel}
        compare={<Population code={b.code} t={translate} />}
        office={
          <Fragment>
            {b.code === "0803748041" && (
              <Fragment>
                <Clinic t={translate} small={true} />
                <button className="link3" onClick={() => show("health")}>
                  {translate(
                    "How to choose a clinic",
                    "Paano pumili ng klinika",
                  )}{" "}
                  <ChevronRight size={16} />
                </button>
              </Fragment>
            )}
            {b.code === community.election.code && (
              <Fragment>
                <ElectionOffice t={translate} lang={lang} />
                <VoterWindow t={translate} lang={lang} />
                <a
                  className="source3"
                  href="https://www.comelec.gov.ph/php-tpls-attachments/2028NLE/Resolutions/com_res_11294.pdf#page=3"
                  target="_blank"
                  rel="noreferrer"
                >
                  COMELEC • 11294, p. 3 (PDF)
                </a>
                <br />
                <button className="link3" onClick={() => show("voter")}>
                  {translate(
                    "Voter registration and transfers",
                    "Pagpaparehistro at paglipat ng botante",
                  )}{" "}
                  <ChevronRight size={16} />
                </button>
              </Fragment>
            )}
            {b.name === "Buntay" && (
              <Fragment>
                <h3>
                  {translate("Public office in Buntay", "Opisina sa Buntay")}
                </h3>
                <p>
                  Municipal Trial Court • Brgy. Buntay, Tanauan, Leyte
                  <br />
                  {"0936 823 4113 · "}
                  {translate("Confirm hours", "Tiyakin ang oras")}
                </p>
                <a href="mailto:mtc2tnn000@judiciary.gov.ph">
                  mtc2tnn000@judiciary.gov.ph
                </a>
                <br />
                <Citation id="court" />
              </Fragment>
            )}
          </Fragment>
        }
      />
    );
  let editPanel = chapels.find((e) => e.code === b.code);
  return (
    <article className="profile">
      <p className="fine caution9">
        {translate(
          "Hall address, coordinates, hours and contacts are unverified.",
          "Hindi pa tiyak ang address, lokasyon sa mapa, oras ng opisina at mga kontak ng barangay hall.",
        )}
      </p>
      <Officers code={b.code} t={translate} key={b.code} />
      {editPanel && <ChapelLink c={editPanel} t={translate} show={show} />}
      {schoolPanel}
      <Nearby code={b.code} t={translate} show={show} />
      <dl className="facts">
        <div>
          <dt>{translate("2024 population", "Populasyon noong 2024")}</dt>
          <dd>{b.population.toLocaleString("en-PH")}</dd>
        </div>
        <div>
          <dt>{translate("PSA classification", "Uri ayon sa PSA")}</dt>
          <dd>
            {b.category === "Urban"
              ? translate("Urban", "Urban")
              : translate("Rural", "Rural")}
          </dd>
        </div>
        <div>
          <dt>PSGC</dt>
          <dd>
            <code>{b.code}</code>
          </dd>
        </div>
      </dl>
      <div className="fine">
        <Citation
          id="psgc"
          label={
            "PSA • 2024 POPCEN / PSGC · " +
            formatDate(community.edition, lang === "fil")
          }
        />{" "}
        {"· "}
        {translate("Checked", "Sinuri")}{" "}
        {formatDate(community.sources.psgc.checked, lang === "fil")}
      </div>
      <Population code={b.code} t={translate} />
      <div className="profileGrid">
        <section>
          {b.name === "San Miguel" && (
            <Fragment>
              <h3>EVSU • Tanauan Campus</h3>
              <p>Havana St., Brgy. San Miguel, Tanauan, Leyte</p>
              <Citation id="campus" />
              <br />
              <button className="link3" onClick={() => show("study")}>
                {translate(
                  "Programs and admission",
                  "Mga programa at aplikasyon",
                )}{" "}
                <ChevronRight size={16} />
              </button>
            </Fragment>
          )}
          {pickupPanel}
        </section>
        <section>
          {venuesPanel}
          <h3>
            {translate("For Tanauan residents", "Para sa mga taga-Tanauan")}
          </h3>
          <p className="fine">
            {translate(
              "Municipality-wide links. Services may be online or outside this barangay.",
              "Para sa buong bayan. Maaaring online o sa ibang lugar ang serbisyo.",
            )}
          </p>
          <Tasks
            t={translate}
            lang={lang}
            show={show}
            subset={[
              "health",
              "register",
              "help",
              "power",
              "water-help",
              "voter",
              "emergency",
            ]}
            compact={true}
          />
          <button className="link3" onClick={() => show("services")}>
            {translate("All service guides", "Lahat ng gabay")}{" "}
            <ChevronRight size={15} />
          </button>
        </section>
      </div>
      {compare}
    </article>
  );
}

export function Nearby({ code: code, t: translate, show: show }) {
  let schoolId = {
      "0803748054": 303386,
      "0803748010": 191524,
      "0803748025": 191527,
    }[code],
    school = schools.find((e) => e.id === schoolId),
    training = code === "0803748010";
  return (
    <Fragment>
      {code === "0803748011" && (
        <p>
          {translate(
            "Bislig Elementary School • National Road in the May 2025 record.",
            "Bislig Elementary School • National Road ayon sa tala noong Mayo 2025.",
          )}{" "}
          <Citation id="venues" page={64} label="COMELEC" />{" "}
          <a
            className="source3"
            target="_blank"
            rel="noreferrer"
            href="https://region8.deped.gov.ph/wp-content/uploads/2025/04/Apil-8-BID-DOCS-2025-LTE-SME.pdf#page=52"
          >
            DepEd • 2025, p. 52 ↗
          </a>
        </p>
      )}
      {school && (
        <Fragment>
          <button
            className="link3"
            onClick={() => show("local/school/" + schoolId)}
          >
            {school.name}
            {" · "}
            {schoolId}
            {" ›"}
          </button>
          <a
            className="source3"
            href={
              "https://www.nid.deped.gov.ph/public-dashboard/region/Region%20VIII/division/Leyte?page=" +
              (schoolId === 303386 ? 24 : 22)
            }
            target="_blank"
            rel="noreferrer"
          >
            DepEd NID • Leyte ↗
          </a>
        </Fragment>
      )}
      {training && (
        <Fragment>
          <h3>BTLIFA • Binongto-an</h3>
          <p>
            0953 128 6116 ·{" "}
            {translate(
              "Ask about the next intake, fees and scholarships. TESDA lists these courses. Openings are unconfirmed.",
              "Itanong ang susunod na pagpapatala, bayad at scholarship. Nasa tala ng TESDA ang mga kurso. Hindi pa tiyak kung may bakante.",
            )}
          </p>
          {[
            [
              "Organic Agriculture Production",
              "currentFilter=agricultu&page=10",
            ],
            [
              "Landscape Installation and Maintenance (Softscape)",
              "SearchCourse=landscape",
            ],
            ["Agroentrepreneurship", "currentFilter=entrepreneurship&page=2"],
          ].map(([e, t]) => (
            <div key={t}>
              <a
                className="source3"
                href={"https://www.tesda.gov.ph/Tvi/Result?" + t}
                target="_blank"
                rel="noreferrer"
              >
                {e}
                {" NC II ↗"}
              </a>
            </div>
          ))}
        </Fragment>
      )}
    </Fragment>
  );
}
