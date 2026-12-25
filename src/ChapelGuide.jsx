import { useRef } from "preact/hooks";
import { Fragment } from "preact";
import {
  directories,
  vicariate,
  chapels,
  chapelTitle,
  chapelMatches,
} from "./chapels";
import { ChevronRight, Church, Search } from "lucide-react";
import { SalvadorSchedule } from "./Schedule";
export function placeButton(id, name, show) {
  return (
    <button className="way14" data-local-link={id} onClick={() => show(id)}>
      {name}
      <ChevronRight size={17} aria-hidden={true} />
    </button>
  );
}

export function directoryNote(t) {
  return t(
    "Archdiocese of Palo • Undated directory, checked December 15, 2026 (PHT)",
    "Arkidiyosesis ng Palo • Walang petsa ang direktoryo. Sinuri noong Disyembre 15, 2026 (PHT)",
  );
}

export function chapelSource(url, label) {
  return (
    <a className="ref14" href={url} target="_blank" rel="noreferrer">
      {label}
      {"\xA0↗"}
    </a>
  );
}

export function chapelReminder(t) {
  return (
    <p className="caution9">
      {t(
        "Check Mass times with the parish. An older baptismal register may be with a different parish.",
        "Tiyakin sa parokya ang oras ng Misa. Maaaring nasa ibang parokya ang lumang rehistro ng binyag.",
      )}
    </p>
  );
}

export function registerSteps(t) {
  return (
    <Fragment>
      <h3 tabIndex={-1} id="record14">
        {t("Requesting a baptismal record", "Paghingi ng tala ng binyag")}
      </h3>
      <ol>
        <li>
          {t(
            "Give the parish the chapel or church name, barangay and approximate year of baptism. Ask who kept the register that year, even if you now live elsewhere.",
            "Sabihin sa parokya ang pangalan ng kapilya o simbahan, barangay at tinatayang taon ng binyag. Itanong kung sino ang nag-ingat ng rehistro noon, kahit lumipat ka na ng tirahan.",
          )}
        </li>
        <li>
          {t(
            "Have the name as recorded and the purpose of the copy ready. For a wedding, ask the receiving parish whether it needs a recently issued copy with annotations.",
            "Ihanda ang pangalang nasa tala at sabihin kung para saan ang kopya. Kung ikakasal, itanong sa tatanggap na parokya kung kailangan ang bagong kopyang may anotasyon.",
          )}
        </li>
        <li>
          {t(
            "Ask about appointments, ID, authorization, fees, processing time and pickup. Do not send IDs or certificates online.",
            "Itanong kung kailangan ng appointment, ID o pahintulot. Alamin ang bayad, tagal ng pagproseso at paraan ng pagkuha. Huwag magpadala ng ID o sertipiko online.",
          )}
        </li>
      </ol>
      {chapelSource(
        "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib2-cann460-572_en.html",
        t(
          "Parish registers • Canon 535",
          "Mga rehistro ng parokya • Kanon 535",
        ),
      )}
    </Fragment>
  );
}

export function localReport(t) {
  return (
    <Fragment>
      <p>
        {t(
          "A local contributor confirmed that Sr. San Roque Chapel in Barangay San Roque belongs to Assumption of Our Lady Parish.",
          "Kinumpirma ng isang taga-rito na sakop ng Assumption of Our Lady Parish ang Sr. San Roque Chapel sa Barangay San Roque.",
        )}
      </p>
      <p className="fine">
        {t(
          "Local report • December 15, 2026 (PHT)",
          "Lokal na ulat • Disyembre 15, 2026 (PHT)",
        )}
      </p>
      <p>
        {t(
          "Confirm the entrance locally. Opening hours and chapel Mass times are unconfirmed.",
          "Itanong sa barangay kung saan ang pasukan. Hindi pa tiyak ang oras ng pagbubukas at iskedyul ng Misa.",
        )}
      </p>
    </Fragment>
  );
}

export function ChapelLink({ c: c, t: translate, show: show }) {
  if (!c.parish)
    return (
      <section className="join14">
        <h4>{c.title}</h4>
        {localReport(translate)}
        {placeButton(
          "local/" + c.localParish,
          "Assumption of Our Lady Parish",
          show,
        )}
        {placeButton(
          c.id,
          translate(
            "Chapel details and baptismal records",
            "Tala ng kapilya at mga rekord ng binyag",
          ),
          show,
        )}
      </section>
    );
  let r = directories[c.parish];
  return (
    <section className="join14">
      <h3>
        <Church size={19} aria-hidden={true} />{" "}
        {translate("Chapel in the directory", "Kapilya sa direktoryo")}
      </h3>
      <p>
        <strong>{c.title}</strong>
        {" · "}
        {c.place}
      </p>
      <p>
        {translate("Listed under", "Nakalista sa")} {r.name}
        {", "}
        {r.place}.{" "}
        {translate(
          "For baptismal records, ask which parish kept the register in the year of baptism.",
          "Para sa tala ng binyag, itanong kung aling parokya ang may hawak ng rehistro noong taon ng binyag.",
        )}
      </p>
      {c.parish === "salvador" && (
        <SalvadorSchedule t={translate} where={c.place} />
      )}
      {placeButton(c.id, translate("Chapel details", "Tala ng kapilya"), show)}
      {chapelSource(r.url, directoryNote(translate))}
    </section>
  );
}

export function ParishShortcuts({ t: translate }) {
  return (
    <nav
      className="jump14"
      aria-label={translate("On this page", "Sa pahinang ito")}
    >
      {[
        ["office14", translate("Office", "Opisina")],
        ["record14", translate("Records", "Binyag")],
        ["list14", translate("Chapels", "Kapilya")],
        ["history14", translate("History", "Kasaysayan")],
      ].map(([e, t]) => (
        <button
          aria-controls={e}
          onClick={() => {
            let t = document.getElementById(e);
            (t?.focus({
              preventScroll: true,
            }),
              t?.scrollIntoView({
                block: "start",
              }));
          }}
          key={e}
        >
          {t}
        </button>
      ))}
    </nav>
  );
}

export function ParishContext({ side: side, t: translate, show: show }) {
  let parish = directories[side],
    isVincent = side === "vincent";
  return (
    <section className="context14">
      <h3 tabIndex={-1} id="history14">
        {translate("Parish history", "Kasaysayan ng parokya")}
      </h3>
      <p>
        {isVincent
          ? translate(
              "The Canramos mission began in 2005. August 14 is its local fiesta. No program for the next celebration is confirmed.",
              "Nagsimula ang misyon sa Canramos noong 2005. Agosto 14 ang lokal na pista. Hindi pa tiyak ang programa sa susunod na pagdiriwang.",
            )
          : translate(
              "The main church is in Barangay Salvador. The mission station opened on June 2, 2004 and became a quasi-parish on June 2, 2005. Church reconstruction finished in August 2016. It became a parish in November 2017.",
              "Nasa Barangay Salvador ang pangunahing simbahan. Itinatag ang himpilan ng misyon noong Hunyo 2, 2004 at naging quasi-parish noong Hunyo 2, 2005. Natapos ang muling pagtatayo ng simbahan noong Agosto 2016. Naging parokya ito noong Nobyembre 2017.",
            )}
      </p>
      {chapelSource(parish.url, directoryNote(translate))}
      <p>
        {translate(
          "A 2023 chancery letter lists this parish in the Palo Vicariate.",
          "Kasama ang parokya sa Bikarya ng Palo ayon sa liham ng kansilyeriya noong 2023.",
        )}
      </p>
      {chapelSource(
        vicariate,
        translate(
          "Archdiocese of Palo • 2023 letter, p. 2 (PDF)",
          "Arkidiyosesis ng Palo • Liham noong 2023, p. 2 (PDF)",
        ),
      )}
      {registerSteps(translate)}
      <h3 tabIndex={-1} id="list14">
        {translate(
          "Chapels in the parish directory",
          "Mga kapilya sa direktoryo ng parokya",
        )}
      </h3>
      {chapelReminder(translate)}
      <p>
        {translate(
          "Parish histories describe a transfer of Cogon, Linao and Lay-ahan from Salvador to Canramos. Give the original place and year when tracing a record.",
          "Ayon sa kasaysayan ng parokya, dating sakop ng Salvador ang Cogon, Linao at Lay-ahan bago nailipat sa Canramos. Sabihin ang dating lugar at taon kapag naghahanap ng rekord.",
        )}
      </p>
      {chapels
        .filter((t) => t.parish === side)
        .map((e) => (
          <div key={e.id}>
            {placeButton(e.id, chapelTitle(e, translate), show)}
          </div>
        ))}
      {placeButton(
        "local/chapels",
        translate("All chapel records", "Lahat ng tala ng kapilya"),
        show,
      )}
    </section>
  );
}

export function ChapelGuide({
  id: id,
  t: translate,
  show: show,
  term: term,
  change: change,
  side: side,
  choose: choose,
}) {
  let field = useRef(null),
    chapel = chapels.find((t) => t.id === id);
  if (chapel && !chapel.parish)
    return (
      <article className="context14">
        <p className="localTag">
          {translate(
            "Location and parish confirmed locally",
            "Lokasyon at parokya ayon sa lokal na ulat",
          )}
        </p>
        {localReport(translate)}
        {chapelSource(
          "https://www.openstreetmap.org/way/246063802",
          translate(
            "Community map • 2015, entrance unverified",
            "Mapa ng komunidad • 2015, hindi tiyak ang pasukan",
          ),
        )}
        {placeButton(
          "local/" + chapel.localParish,
          "Assumption of Our Lady Parish",
          show,
        )}
        {placeButton(
          chapel.code,
          "Barangay " + chapel.place + " · " + chapel.code,
          show,
        )}
        <p className="caution9">
          {translate(
            "The 2026 Misa de Gallo poster names the barangay only. It does not identify the chapel as the venue.",
            "Barangay lang ang nakasaad sa paskil ng Misa de Gallo 2026. Hindi nakasaad kung sa kapilya gaganapin ang Misa.",
          )}
        </p>
        <p>
          {translate(
            "For a baptism here, start with the Assumption parish office in Buntay. Ask who holds the original entry.",
            "Kung dito bininyagan, sa opisina muna ng parokya ng Asuncion sa Buntay magtanong kung sino ang may hawak ng orihinal na tala.",
          )}
        </p>
        {registerSteps(translate)}
        <Chancery t={translate} />
        {placeButton(
          "local/baptism",
          translate(
            "Baptismal certificate guide",
            "Gabay sa sertipiko ng binyag",
          ),
          show,
        )}
        {placeButton(
          "local/chapels",
          translate("Chapel directory", "Direktoryo ng mga kapilya"),
          show,
        )}
      </article>
    );
  if (chapel) {
    let e = directories[chapel.parish];
    return (
      <article className="context14">
        <p className="localTag">{chapel.place}, Tanauan, Leyte</p>
        <p>
          {translate(
            "The diocesan directory lists this chapel under",
            "Sa direktoryo ng diyosesis, ang kapilyang ito ay nakalista sa",
          )}{" "}
          <strong>{e.name}</strong>
          {" ("}
          {e.place}).
        </p>
        {chapel.key === "025" && (
          <p>
            {translate(
              "The directory spells Guingawan as Guingauan. PSA uses Guingawan.",
              "Guingauan ang baybay sa direktoryo. Guingawan ang gamit ng PSA.",
            )}
          </p>
        )}
        {!chapel.code && (
          <p>
            {translate(
              "The directory names the sitio only. Its barangay is unconfirmed.",
              "Sitio lang ang nakasaad. Hindi pa tiyak kung saang barangay ito kabilang.",
            )}
          </p>
        )}
        {chapelSource(e.url, directoryNote(translate))}
        {chapel.parish === "salvador" && (
          <SalvadorSchedule t={translate} where={chapel.place} />
        )}
        {chapelReminder(translate)}
        {placeButton("local/" + chapel.parish, e.name, show)}
        {chapel.code &&
          placeButton(
            chapel.code,
            "Barangay " + chapel.place + " · " + chapel.code,
            show,
          )}
        {registerSteps(translate)}
        {placeButton(
          "local/baptism",
          translate(
            "Baptismal certificate guide",
            "Gabay sa sertipiko ng binyag",
          ),
          show,
        )}
        {placeButton(
          "local/chapels",
          translate("Back to chapel directory", "Bumalik sa direktoryo"),
          show,
        )}
      </article>
    );
  }
  let l = chapelMatches(term, side);
  return (
    <section className="context14">
      <p>
        {translate(
          "20 diocesan entries and 1 local report. Choose a parish or search by place.",
          "20 tala ng diyosesis at 1 lokal na ulat. Pumili ng parokya o maghanap ayon sa lugar.",
        )}
      </p>
      <label className="lookup14">
        <Search size={18} aria-hidden={true} />{" "}
        {translate("Chapel or barangay", "Kapilya o barangay")}
        <input
          id="chapelQuery"
          ref={field}
          type="search"
          placeholder="San Roque, Lay-ahan, St. Jude"
          value={term}
          onInput={(e) => change(e.currentTarget.value)}
          onKeyDown={(e) => {
            e.key === "Enter" &&
              !("isComposing" in e && e.isComposing) &&
              l.length === 1 &&
              show(l[0].id);
          }}
        />
      </label>
      <div
        className="choice14"
        role="group"
        aria-label={translate("Parish", "Parokya")}
      >
        {["", "vincent", "salvador", "assumption"].map((e) => (
          <button aria-pressed={side === e} onClick={() => choose(e)} key={e}>
            {e === "assumption"
              ? "Assumption"
              : e
                ? directories[e].place
                : translate("All", "Lahat")}
          </button>
        ))}
      </div>
      <div className="total14">
        <strong role="status">
          {l.length} {translate("of", "sa")} {chapels.length}
        </strong>
        <button
          onClick={() => {
            (choose(""), change(""), field.current?.focus());
          }}
        >
          {translate("Reset", "Ibalik lahat")}
        </button>
      </div>
      {!l.length &&
      /\b(batangas|tanauan city|city of tanauan)\b/.test(term.toLowerCase()) ? (
        <p>
          {translate(
            "This list covers Tanauan, Leyte. For Tanauan City, Batangas, check the city’s parish listings.",
            "Para sa Tanauan, Leyte ang talaang ito. Para sa Tanauan City, Batangas, tingnan ang talaan ng mga parokya sa lungsod.",
          )}
        </p>
      ) : (
        !l.length && (
          <p>
            {translate(
              "No matching record. Try a shorter name or reset.",
              "Walang tugmang tala. Paikliin ang pangalan o ibalik lahat.",
            )}
          </p>
        )
      )}
      {l.map((e) => (
        <button
          className="entry14"
          data-local-link={e.id}
          onClick={() => show(e.id)}
          key={e.id}
        >
          <span>
            <b>{e.place}</b>
            <small>
              {e.title}
              {" ·"}{" "}
              {e.parish
                ? directories[e.parish].place
                : translate(
                    "Assumption · Local report",
                    "Assumption · Lokal na ulat",
                  )}
            </small>
          </span>
          <ChevronRight size={18} aria-hidden={true} />
        </button>
      ))}
      {chapelReminder(translate)}
      <p>
        {translate(
          "The Assumption entry comes from a local report. The parish Christmas notice lists places for Mass without naming individual chapels.",
          "Mula sa lokal na ulat ang tala para sa Assumption. Mga lugar lang ang nakasaad sa paskil ng Misa sa Pasko ng parokya. Walang nakapangalan na kapilya.",
        )}
      </p>
      {placeButton("local/simbang-gabi", "Simbang Gabi 2026", show)}
      {Object.values(directories).map((e) => (
        <div key={e.place}>
          {chapelSource(e.url, e.place + " · " + directoryNote(translate))}
        </div>
      ))}
    </section>
  );
}

export function Chancery({ t: translate }) {
  return (
    <div className="refs13">
      <p>
        {translate(
          "Still looking for the register? Ask the Archdiocesan Chancery in Barangay Salvacion, Palo, Leyte which parish to contact. Request the certificate from the parish holding the entry.",
          "Hindi pa makita ang rehistro? Itanong sa Archdiocesan Chancery sa Barangay Salvacion, Palo, Leyte kung aling parokya ang lalapitan. Sa parokyang may hawak ng tala humingi ng sertipiko.",
        )}{" "}
        <strong>(053) 832-1467</strong>
      </p>
      {chapelSource(
        "https://archdioceseofpalo.org/wp-content/uploads/2022/02/CIRCULAR-Prtcl.-No.-002-s.-2022.pdf#page=1",
        translate(
          "Chancery • 2022 circular, p. 1 (PDF)",
          "Kansilyeriya • Sirkular 2022, p. 1 (PDF)",
        ),
      )}
    </div>
  );
}
