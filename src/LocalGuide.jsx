import { useRef } from "preact/hooks";
import { Fragment } from "preact";
import { outsideLeyte } from "./routes";
import {
  types,
  typeName,
  schools,
  schoolRoute,
  localTitle,
  matchSchools,
} from "./local";
import community from "../data/community.json";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Church,
  FileText,
  GraduationCap,
} from "lucide-react";
import { VincentSchedule, SalvadorSchedule, Schedule } from "./Schedule";
import { ParishShortcuts, ParishContext, ChapelGuide } from "./ChapelGuide";
export function LocalRow({ id: id, t: translate, show: show, note = "" }) {
  let Icon =
      id.startsWith("local/chapel") ||
      id === "local/parishes" ||
      id === "local/assumption" ||
      id === "local/vincent" ||
      id === "local/salvador"
        ? Church
        : id === "local/festivals" || id === "local/simbang-gabi"
          ? CalendarDays
          : id === "local/schools"
            ? GraduationCap
            : id === "local"
              ? BookOpen
              : FileText,
    school = id.startsWith("local/school/");
  return (
    <button className="localRow" data-local-link={id} onClick={() => show(id)}>
      {!school && <Icon size={23} aria-hidden={true} />}
      <span>
        <b lang={school ? "en" : void 0}>{localTitle(id, translate)}</b>
        {note && <small>{note}</small>}
      </span>
      <ChevronRight size={19} aria-hidden={true} />
    </button>
  );
}

export function schoolLabel(kind, t) {
  return kind === "secondary"
    ? t("Public high school", "Pampublikong high school")
    : typeName(kind, t);
}

export function sourceLink(url, label) {
  return (
    <a className="localSource" href={url} target="_blank" rel="noreferrer">
      {label} <ArrowUpRight size={16} aria-hidden={true} />
    </a>
  );
}

export function LocalGuide({
  id: id,
  t: translate,
  show: show,
  term: term,
  setTerm: setTerm,
  filter: filter,
  setFilter: setFilter,
  chapel: chapel,
}) {
  let row = (e, r) => (
      <LocalRow id={"local/" + e} show={show} t={translate} note={r} />
    ),
    field = useRef(null),
    school = schools.find((t) => schoolRoute(t) === id),
    filtered =
      community.schools.find((e) => e.id === String(school?.id)) ??
      (school?.id === 404703
        ? {
            code: "0803748040",
          }
        : school?.id === 303388 || school?.id === 303437
          ? {
              code: "0803748041",
            }
          : void 0),
    update = id === "local/vincent",
    p = outsideLeyte(term),
    m = id === "local/schools" && !p ? matchSchools(term, filter) : [],
    h = translate(
      "Sources reviewed 14 Dec 2026",
      "Sinuri ang mga sanggunian noong 14 Dis 2026",
    ),
    g = translate(
      "Archdiocese of Palo parish directory • undated",
      "Direktoryo ng mga parokya ng Arkidiyosesis ng Palo • walang petsa",
    ),
    _ = () =>
      row(
        "records",
        translate(
          "Enrollment, school records and district addresses",
          "Pagpapatala, mga rekord at address ng distrito",
        ),
      ),
    v = () =>
      row(
        "baptism",
        translate(
          "Baptized in a chapel? Find the parish with your record.",
          "Sa kapilya bininyagan? Hanapin ang parokyang may hawak ng tala.",
        ),
      ),
    y = () =>
      row(
        "chapels",
        translate(
          "20 diocesan entries and 1 local report",
          "20 tala ng diyosesis at 1 lokal na ulat",
        ),
      ),
    b = () => (
      <Fragment>
        {row(
          "assumption",
          translate(
            "Buntay • Church history, records and August 15 feast",
            "Buntay • Kasaysayan, mga tala at pista sa Agosto 15",
          ),
        )}
        {row(
          "vincent",
          translate(
            "Canramos • Misa de Gallo and Christmas Masses",
            "Canramos • Misa de Gallo at mga Misa sa Pasko",
          ),
        )}
        {row(
          "salvador",
          translate(
            "Salvador • Chapel and parish Masses",
            "Salvador • Mga Misa sa kapilya at parokya",
          ),
        )}
      </Fragment>
    );
  return (
    <article className="localGuide">
      {id.startsWith("local/chapel") && (
        <ChapelGuide id={id} show={show} t={translate} {...chapel} />
      )}
      {id === "local" && (
        <Fragment>
          <div className="localMenu">
            {row(
              "simbang-gabi",
              translate(
                "Masses by date and place through January 1",
                "Mga Misa ayon sa petsa at lugar hanggang Enero 1",
              ),
            )}
            {row(
              "parishes",
              translate(
                "Parish offices, Mass notices and baptismal certificates",
                "Mga opisina ng parokya, anunsiyo sa Misa at sertipiko ng binyag",
              ),
            )}
            {y()}
            {row(
              "schools",
              translate(
                "48 schools • Enrollment and school records",
                "48 paaralan • Pagpapatala at mga rekord",
              ),
            )}
            {row(
              "festivals",
              translate(
                "Pasaka Festival, Canramos fiesta and Tanauan Day",
                "Pasaka Festival, pista ng Canramos at Araw ng Tanauan",
              ),
            )}
          </div>
        </Fragment>
      )}
      {id === "local/simbang-gabi" && (
        <div className="feature12">
          <Schedule t={translate} show={show} mode="guide" />
        </div>
      )}
      {id === "local/parishes" && (
        <Fragment>
          <div className="localMenu">
            {row(
              "simbang-gabi",
              translate(
                "Buntay, Canramos and Salvador • December 2026 to January 1, 2027",
                "Buntay, Canramos at Salvador • Disyembre 2026 hanggang Enero 1, 2027",
              ),
            )}
            {b()}
            {y()}
            {v()}
          </div>
        </Fragment>
      )}
      {update && (
        <Fragment>
          <p className="localTag">
            {translate(
              "Barangay Canramos, Tanauan, Leyte",
              "Barangay Canramos, Tanauan, Leyte",
            )}
          </p>
          <ParishShortcuts t={translate} />
          <h3>
            {translate("December 2026 schedule", "Iskedyul sa Disyembre 2026")}
          </h3>
          <div className="sched13">
            <VincentSchedule t={translate} />
          </div>
          {row(
            "simbang-gabi",
            translate(
              "Compare dates and places",
              "Ihambing ang mga petsa at lugar",
            ),
          )}
          <p className="caution9">
            {translate(
              "Regular weekday and Sunday Mass times are unconfirmed. Check the latest parish notice before travelling.",
              "Hindi pa tiyak ang regular na oras ng Misa tuwing karaniwang araw at Linggo. Tingnan muna ang pinakabagong anunsiyo ng parokya.",
            )}
          </p>
          {sourceLink(
            "https://www.facebook.com/SVFdeTanauan/",
            translate(
              "Parish announcements on Facebook",
              "Mga anunsiyo ng parokya sa Facebook",
            ),
          )}
          <h3 id="office14" tabIndex={-1}>
            {translate("Parish office", "Opisina ng parokya")}
          </h3>
          <p>
            <strong>0945 536 1142</strong>
            {" ·"}{" "}
            {translate(
              "Listed by the parish and diocese. Confirm hours before visiting. Do not send IDs or certificates.",
              "Nakalista sa parokya at diyosesis. Tiyakin ang oras bago pumunta. Huwag magpadala ng ID o sertipiko.",
            )}
          </p>
          <p>
            {translate(
              "Ask the Canramos parish office which register holds your record and when the office accepts requests. Office hours and fees are unconfirmed.",
              "Itanong sa opisina ng parokya sa Canramos kung nasaan ang tala at kailan tumatanggap ng kahilingan. Hindi pa tiyak ang oras ng opisina at bayad.",
            )}
          </p>
          {v()}
          <button
            className="localRow"
            data-barangay="0803748041"
            onClick={() => show("0803748041")}
          >
            <span>
              <b>
                {translate(
                  "View Barangay Canramos",
                  "Tingnan ang Barangay Canramos",
                )}
              </b>
              <small>PSGC 0803748041</small>
            </span>
            <ChevronRight size={19} />
          </button>
          <ParishContext side="vincent" t={translate} show={show} />
        </Fragment>
      )}
      {id === "local/salvador" && (
        <Fragment>
          <p className="localTag">Barangay Salvador, Tanauan, Leyte</p>
          <ParishShortcuts t={translate} />
          <SalvadorSchedule t={translate} />
          {row(
            "simbang-gabi",
            translate(
              "Compare dates and places",
              "Ihambing ang mga petsa at lugar",
            ),
          )}
          <h3 id="office14" tabIndex={-1}>
            {translate("Parish office", "Opisina ng parokya")}
          </h3>
          <p>
            <strong>0966 833 7409</strong>
            {" ·"}{" "}
            {translate(
              "Number listed by the parish and archdiocese. Confirm regular Mass times and office hours before visiting.",
              "Numerong nakalista sa parokya at arkidiyosesis. Tiyakin muna ang regular na oras ng Misa at ng opisina bago pumunta.",
            )}
          </p>
          {sourceLink(
            "https://www.facebook.com/DLSsalvador/",
            translate(
              "Parish announcements and contact",
              "Mga anunsiyo at kontak ng parokya",
            ),
          )}
          <p>
            {translate(
              "For a baptismal record, tell the Salvador parish office the place and year of baptism. Ask which parish holds the register and how to request a copy.",
              "Sabihin sa opisina ng parokya sa Salvador ang lugar at taon ng binyag. Itanong kung aling parokya ang may hawak ng rehistro at paano humingi ng kopya.",
            )}
          </p>
          {v()}
          <button
            className="localRow"
            data-barangay="0803748044"
            onClick={() => show("0803748044")}
          >
            <span>
              <b>
                {translate(
                  "View Barangay Salvador",
                  "Tingnan ang Barangay Salvador",
                )}
              </b>
              <small>PSGC 0803748044</small>
            </span>
            <ChevronRight size={19} />
          </button>
          <ParishContext side="salvador" t={translate} show={show} />
          <h3>
            {translate(
              "Parish and barangay sources",
              "Mga sanggunian sa parokya at barangay",
            )}
          </h3>
          {sourceLink(
            "https://archdioceseofpalo.org/wp-content/uploads/2021/04/Palo-Clergy-Pastoral-Assignments-2021.pdf#page=2",
            translate(
              "Archdiocese of Palo • Parish assignments, 2021, p. 2 (PDF)",
              "Arkidiyosesis ng Palo • Mga tala ng parokya, 2021, p. 2 (PDF)",
            ),
          )}
          {sourceLink(
            "https://psa.gov.ph/classification/psgc/barangays/0803748000",
            translate(
              "PSA • Barangays of Tanauan, Leyte",
              "PSA • Mga barangay ng Tanauan, Leyte",
            ),
          )}
        </Fragment>
      )}
      {id === "local/baptism" && (
        <Fragment>
          <p>
            {translate(
              "Ask the parish that recorded the baptism for a copy. A baptismal certificate is different from a civil birth certificate.",
              "Humingi ng kopya sa parokyang nagtala ng binyag. Magkaiba ang sertipiko ng binyag at sertipiko ng kapanganakan.",
            )}
          </p>
          <h3>
            {translate(
              "What if I was baptized in a chapel?",
              "Paano kung sa kapilya ako bininyagan?",
            )}
          </h3>
          <p>
            {translate(
              "Tell the parish the chapel’s name, the barangay and the approximate year. Ask which parish kept the baptismal register for that chapel that year.",
              "Sabihin sa parokya ang pangalan ng kapilya, ang barangay at ang tinatayang taon ng binyag. Itanong kung aling parokya ang nagtala ng mga binyag sa kapilya noong taong iyon.",
            )}
          </p>
          <h3>
            {translate(
              "Which parish has my record?",
              "Saang parokya ko hahanapin ang tala?",
            )}
          </h3>
          <p>
            {translate(
              "Start where the baptism took place. Your current address doesn’t determine where the record is kept. If you’re unsure, give the parish the place and approximate year and ask where to look.",
              "Magsimula sa lugar ng binyag. Hindi ang tirahan mo ngayon ang batayan kung nasaan ang tala. Kung hindi ka sigurado, sabihin sa parokya ang lugar at tinatayang taon ng binyag at itanong kung saan hahanapin ang tala.",
            )}
          </p>
          <h3>
            {translate("What should I have ready?", "Ano ang ihahanda ko?")}
          </h3>
          <p>
            {translate(
              "Have the name as recorded, the place and an approximate date ready for the parish. Ask what proof or authorization you need, how much a copy costs and when you can collect it. Requirements and fees are unverified.",
              "Ihanda ang pangalang nasa tala, lugar at tinatayang petsa ng binyag. Itanong kung anong katibayan o pahintulot ang kailangan, kung may bayad at kung kailan makukuha ang kopya. Hindi pa tiyak ang mga kailangan at bayad.",
            )}
          </p>{" "}
          <h3>
            {translate(
              "Find a parish office",
              "Hanapin ang opisina ng parokya",
            )}
          </h3>
          {b()}
          {y()}
          <button className="inline" onClick={() => show("birth")}>
            {translate(
              "Need a civil birth certificate?",
              "Sertipiko ng kapanganakan ang kailangan?",
            )}{" "}
            <ChevronRight size={18} />
          </button>
          <h3>{translate("Parish registers", "Mga rehistro ng parokya")}</h3>
          {sourceLink(
            "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib2-cann460-572_en.html",
            translate(
              "Vatican • Parish registers, Can. 535 (1983)",
              "Vatican • Mga rehistro ng parokya, Can. 535 (1983)",
            ),
          )}
          {sourceLink(
            "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib4-cann834-878_en.html",
            translate(
              "Vatican • Baptismal records, Can. 877",
              "Vatican • Mga tala ng binyag, Can. 877",
            ),
          )}
        </Fragment>
      )}
      {id === "local/festivals" && (
        <Fragment>
          <p className="caution9">
            {translate(
              "These are traditional dates. The next program, venues and times are unconfirmed. Check the organizers’ announcement before traveling.",
              "Ito ang mga nakagawiang petsa. Hindi pa tiyak ang susunod na programa, lugar at oras. Tingnan ang anunsiyo ng mga tagapag-organisa bago bumiyahe.",
            )}
          </p>
          <div className="localEvents">
            <section>
              <strong>{translate("August 14", "Agosto 14")}</strong>
              <h3>Pasaka Festival</h3>
              <p>
                {translate(
                  "First celebrated in 1991, Pasaka honors Our Lady of the Assumption through street dancing and dance drama.",
                  "Unang ipinagdiwang noong 1991, ang Pasaka ay pagpupugay sa Mahal na Birhen ng Asuncion sa pamamagitan ng sayaw sa kalye at dulang sayaw.",
                )}
              </p>
              {sourceLink(
                "https://tpb.gov.ph/events/pasaka-festival/",
                "Tourism Promotions Board • Pasaka",
              )}
              {sourceLink(
                "https://carloloreto.com.ph/wp-content/uploads/2025/03/ITEM-NO.-40.pdf#page=18",
                translate(
                  "Town profile • 2025, p. 18 (PDF)",
                  "Tala ng bayan • 2025, p. 18 (PDF)",
                ),
              )}
            </section>
            <section>
              <strong>{translate("August 14", "Agosto 14")}</strong>
              <h3>{translate("Canramos fiesta", "Pista ng Canramos")}</h3>
              <p>
                {translate(
                  "Canramos holds a separate fiesta for St. Vincent Ferrer on the same day as Pasaka.",
                  "Kasabay ng Pasaka ang hiwalay na pagdiriwang ng parokya para kay San Vicente Ferrer.",
                )}
              </p>
              {row("vincent")}
              <p className="fine">{g}</p>
            </section>
            <section>
              <strong>{translate("August 15", "Agosto 15")}</strong>
              <h3>
                {translate(
                  "Tanauan Day & town fiesta",
                  "Araw ng Tanauan at pista ng bayan",
                )}
              </h3>
              <p>
                {translate(
                  "The town celebrates the feast of Our Lady of the Assumption. Republic Act 7689 declares Tanauan Day a special nonworking public holiday in Tanauan, Leyte.",
                  "Pista ng Mahal na Birhen ng Asuncion. Ayon sa Batas Republika 7689, ang Araw ng Tanauan ay espesyal na araw na walang pasok sa Tanauan, Leyte.",
                )}
              </p>
              {sourceLink(
                "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/2201",
                "RA 7689 • Tanauan Day, 1994",
              )}
              {row("assumption")}
            </section>
          </div>
        </Fragment>
      )}
      {id === "local/schools" && (
        <Fragment>
          <div className="helpEntry">{_()}</div>
          <div className="catalog">
            <label htmlFor="schoolTerm">
              {translate(
                "School name or DepEd ID",
                "Pangalan ng paaralan o DepEd ID",
              )}
            </label>
            <input
              id="schoolTerm"
              type="search"
              ref={field}
              value={term}
              placeholder={translate(
                "Try Kiling or 306324",
                "Hal. Kiling o 306324",
              )}
              autoComplete="off"
              maxLength={90}
              onInput={(e) => setTerm(e.currentTarget.value)}
              onKeyDown={(e) => {
                e.key === "Enter" &&
                  !("isComposing" in e && e.isComposing) &&
                  (m.length === 1
                    ? show(schoolRoute(m[0]))
                    : document.querySelector("#schoolCount")?.focus());
              }}
            />
            <div className="filters">
              {types.map((e) => (
                <button
                  aria-pressed={e === filter}
                  onClick={() => setFilter(e)}
                  key={e}
                >
                  {typeName(e, translate)}
                </button>
              ))}
            </div>
            <div className="localCount">
              <strong role="status" id="schoolCount" tabIndex={-1}>
                {m.length}
                {" / "}
                {schools.length} {translate("listed", "na tala")}
              </strong>
              <button
                className="inline"
                onClick={() => {
                  (setTerm(""), setFilter("all"), field.current?.focus());
                }}
              >
                {translate("Reset", "I-reset")}
              </button>
            </div>
          </div>
          {!m.length && (
            <p className="caution9">
              {p
                ? translate(
                    "Only Tanauan, Leyte is covered here. For Tanauan City, Batangas, check that city’s directory.",
                    "Sakop dito ang Tanauan, Leyte lamang. Para sa Tanauan City, Batangas, tingnan ang direktoryo ng lungsod.",
                  )
                : translate(
                    "No match. Try the six-digit DepEd ID, check the spelling or choose All.",
                    "Walang tugma. Subukan ang anim na digit ng DepEd ID, tingnan ang baybay o piliin ang Lahat.",
                  )}
            </p>
          )}
          <p className="fine">
            {translate(
              "This list is incomplete. Ask the school about grade levels and enrollment dates.",
              "Hindi pa kumpleto ang listahan. Itanong sa paaralan ang mga baitang at petsa ng pagpapatala.",
            )}
          </p>
          <div className="localMenu">
            {m.map((e) => (
              <LocalRow
                t={translate}
                show={show}
                id={schoolRoute(e)}
                note={"DepEd " + e.id + " • " + schoolLabel(e.kind, translate)}
                key={e.id}
              />
            ))}
          </div>
        </Fragment>
      )}
      {school && (
        <Fragment>
          <p className="localTag">
            {"DepEd ID "}
            <b>{school.id}</b>
            {" • "}
            {schoolLabel(school.kind, translate)}
          </p>
          {school.alias && (
            <p>
              {translate("Also listed as", "Nakatala rin bilang")}{" "}
              <strong>{school.alias}</strong>
            </p>
          )}
          {school.place && (
            <p>
              {translate("Location in the record", "Lokasyon sa tala")}
              {" • "}
              {school.place}
            </p>
          )}
          <p className="caution9">
            {translate(
              "Grade levels, enrollment dates and office hours are unconfirmed. Ask the school and mention its DepEd ID.",
              "Hindi pa tiyak ang mga baitang, petsa ng pagpapatala at oras ng opisina. Magtanong sa paaralan at banggitin ang DepEd ID nito.",
            )}
          </p>
          {_()}
          {filtered && (
            <button className="inline" onClick={() => show(filtered.code)}>
              {translate(
                "See linked barangay",
                "Tingnan ang kaugnay na barangay",
              )}{" "}
              <ChevronRight size={18} />
            </button>
          )}
          <h3>{translate("School record", "Tala ng paaralan")}</h3>
          {sourceLink(school.source, "DepEd • " + school.date)}
          {school.extra &&
            sourceLink(
              school.extra,
              translate(
                "DepEd • School listing (PDF)",
                "DepEd • Listahan ng mga paaralan (PDF)",
              ),
            )}
        </Fragment>
      )}
      {id === "local/records" && (
        <Fragment>
          <section className="schoolHelp">
            <h3>
              {translate("Start with the school", "Sa paaralan muna magtanong")}
            </h3>
            <p>
              <b>{translate("Enrolling a student?", "Magpapatala?")}</b>{" "}
              {translate(
                "Ask the school you plan to attend which grades it offers, when to enroll and what to bring.",
                "Itanong sa papasukang paaralan kung anong mga baitang ang bukas, kailan ang pagpapatala at ano ang dadalhin.",
              )}
            </p>
            <p>
              <b>
                {translate(
                  "Need a copy of a record?",
                  "Kailangan ng kopya ng rekord?",
                )}
              </b>{" "}
              {translate(
                "Ask the school you attended. Give the school year and the name of the document you need.",
                "Sa dating paaralan humingi ng kopya. Sabihin kung anong dokumento ang kailangan at kung anong taon ka nag-aral doon.",
              )}
            </p>
            <p>
              {translate(
                "Transferring to a public school? The receiving school requests the permanent record directly from the previous school.",
                "Lilipat sa pampublikong paaralan? Ang tatanggap na paaralan ang direktang hihingi ng permanenteng rekord sa dating paaralan.",
              )}
            </p>
            {sourceLink(
              "https://www.deped.gov.ph/wp-content/uploads/2019/01/DO_s2016_54.pdf#page=3",
              "DepEd • Order 54, s. 2016, p. 3 (PDF)",
            )}
            <button className="inline" onClick={() => show("local/schools")}>
              {translate(
                "Find a school or DepEd ID",
                "Hanapin ang paaralan o DepEd ID",
              )}
              <ChevronRight size={18} />
            </button>
          </section>
          <section className="schoolHelp">
            <h3>
              {translate(
                "Can’t reach the school?",
                "Hindi makontak ang paaralan?",
              )}
            </h3>
            <p>
              {translate(
                "Ask the Schools Division Office of Leyte where to request your records. Give the school name and DepEd ID if you have it.",
                "Itanong sa Schools Division Office of Leyte kung saan hihingi ng rekord. Sabihin ang pangalan ng paaralan at ang DepEd ID kung alam mo.",
              )}
            </p>
            <p>
              <b>Schools Division Office of Leyte</b>
              <br />
              Candahug, Palo, Leyte
            </p>
            <p className="fine">
              {translate(
                "Confirm office hours before traveling to Palo.",
                "Tiyakin muna kung kailan bukas ang opisina bago bumiyahe papuntang Palo.",
              )}
            </p>
            <a className="localSource" href="tel:+63538883527">
              (053) 888-3527
            </a>
            <a className="localSource" href="tel:+63538881573">
              (053) 888-1573
            </a>
            <a className="localSource" href="mailto:leyte.ro8@deped.gov.ph">
              leyte.ro8@deped.gov.ph
            </a>
            {sourceLink(
              "https://sdoleyte.depedleytedivision.com/contact.php",
              translate(
                "SDO Leyte • Official contact directory",
                "SDO Leyte • Opisyal na direktoryo",
              ),
            )}
          </section>
          <section className="schoolHelp">
            <h3>
              {translate(
                "Need an authenticated record?",
                "Kailangan ng pinatunayang rekord?",
              )}
            </h3>
            <p>
              {translate(
                "Ask the office requesting your document if you need certification, authentication and verification (CAV). For CAV or missing school records, check the DepEd guidance with the division office.",
                "Itanong sa humihingi ng dokumento kung kailangan ang certification, authentication and verification (CAV). Para sa CAV o nawawalang rekord, alamin sa dibisyon kung aling hakbang sa gabay ng DepEd ang susundin.",
              )}
            </p>
            {sourceLink(
              "https://region8.deped.gov.ph/2026/10/07/oct-6-2026-rm-no-1299-s-2026-dissemination-of-the-policy-and-procedural-guidelines-on-the-certification-authentication-and-verification-cav-of-basic-education-school-records-including-the/",
              translate(
                "DepEd Region VIII • CAV and school records, October 2026",
                "DepEd Region VIII • CAV at mga rekord ng paaralan, Oktubre 2026",
              ),
            )}
          </section>
          <section className="schoolHelp">
            <h3>
              {translate(
                "Tanauan school districts",
                "Mga distrito ng paaralan sa Tanauan",
              )}
            </h3>
            <p className="caution9">
              {translate(
                "DepEd lists these as delivery addresses. Walk-in services and office hours are unconfirmed.",
                "Para sa paghahatid ng mga padala ang mga address na ito sa tala ng DepEd. Hindi pa tiyak ang oras ng opisina o kung tumatanggap ng walk-in.",
              )}
            </p>
            <ul>
              <li>Tanauan I • Don Pedro St., Buntay</li>
              <li>Tanauan II • Don Simeon St., Canramos</li>
              <li>Tanauan III • Salvador</li>
            </ul>
            {sourceLink(
              "https://www.deped.gov.ph/wp-content/uploads/Annex-B_Allocation-List_2026-B1-CB-007A-1.pdf#page=42",
              translate(
                "DepEd • District delivery addresses, FY 2026, p. 42 (PDF)",
                "DepEd • Mga address para sa paghahatid, FY 2026, p. 42 (PDF)",
              ),
            )}
          </section>{" "}
        </Fragment>
      )}
      {!id.startsWith("local/chapel") && id !== "local/simbang-gabi" && (
        <p className="fine">
          {update || id === "local/salvador"
            ? translate(
                "Sources reviewed 15 Dec 2026",
                "Sinuri ang mga sanggunian noong 15 Dis 2026",
              )
            : h}
        </p>
      )}
    </article>
  );
}
