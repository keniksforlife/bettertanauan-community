import { useState, useEffect } from "preact/hooks";
import { Fragment } from "preact";
import community from "../data/community.json";
import census from "../data/census.json";
import { Households } from "./Officers";
import { Citation } from "./Community";
export const clinicCutoff = "2027-01-01T00:00:00+08:00";

export function Clinic({ t: translate, small = false }) {
  let [valid, setValid] = useState(() => Date.now() < Date.parse(clinicCutoff));
  return (
    useEffect(() => {
      if (!valid) return;
      let e = () => setValid(Date.now() < Date.parse(clinicCutoff)),
        t = setInterval(e, 1e3);
      return (
        document.addEventListener("visibilitychange", e),
        () => {
          (clearInterval(t),
            document.removeEventListener("visibilitychange", e));
        }
      );
    }, [valid]),
    (
      <section className="notice clinic" data-current={valid}>
        <h3>
          {translate(
            "Municipal Health Office of Tanauan",
            "Tanggapan ng Kalusugan ng Tanauan",
          )}
        </h3>
        <p>
          {translate(
            "Corner of E. Ramos and Real Streets, Canramos, Tanauan, Leyte",
            "Kanto ng E. Ramos at Real, Canramos, Tanauan, Leyte",
          )}
        </p>
        <p className="fine">
          {translate(
            "PhilHealth listing dated 30 Sep 2026. Accreditation listed through 31 Dec 2026.",
            "Tala ng PhilHealth noong 30 Set 2026. Nakasaad ang akreditasyon hanggang 31 Dis 2026.",
          )}
        </p>
        {valid ? (
          <Fragment>
            <p>
              0912 057 1447
              <br />
              tanauanleyterhu@gmail.com
            </p>{" "}
            <p className="fine">
              {translate(
                "Confirm hours and current clinic status before visiting. Ask general questions only.",
                "Tiyakin muna ang oras at kasalukuyang kalagayan ng klinika bago pumunta. Pangkalahatang tanong lamang.",
              )}
            </p>
          </Fragment>
        ) : (
          <p role="status">
            <strong>
              {translate(
                "Listing period ended. Check the latest list before visiting.",
                "Tapos na ang panahon sa tala. Tingnan ang bagong listahan bago pumunta.",
              )}
            </strong>
          </p>
        )}
        <Citation id="yak" />
        {(!valid || small) && (
          <div>
            <Citation id="providers" />
          </div>
        )}
      </section>
    )
  );
}

export function Insurance({ t: translate }) {
  return (
    <section className="notice">
      <b>PhilHealth • Tacloban LHIO</b>
      <p>
        {
          "No. 21, Queen of Peace & Real St., Brgy. 76, Fatima Village, Tacloban City, Leyte"
        }
      </p>
      <a href="tel:+63538880804">(053) 888-0804</a>
      <br />
      <a href="mailto:tacloban.pro8@philhealth.gov.ph">
        tacloban.pro8@philhealth.gov.ph
      </a>
      <p className="fine">
        {translate(
          "Ask about membership and clinic selection. Confirm hours first.",
          "Itanong ang tungkol sa pagsapi at pagpili ng klinika. Tiyakin muna ang oras.",
        )}
      </p>
      <Citation id="lhio" />
    </section>
  );
}

export function NextSteps({ id: id, t: translate }) {
  return id === "health" ? (
    <Fragment>
      <Clinic t={translate} />
      <h3>
        {translate("Before your first visit", "Bago ang unang pagbisita")}
      </h3>
      <ol>
        <li>
          {translate(
            "Update your membership and confirm your clinic in the eGov app, PhilHealth Member Portal or a Local Health Insurance Office.",
            "I-update ang pagkakasapi at kumpirmahin ang klinika sa eGov app, PhilHealth Member Portal o Local Health Insurance Office.",
          )}
        </li>
        <li>
          {translate(
            "Arrange a First Patient Encounter with that clinic. Ask what identification to bring. The clinic verifies your PhilHealth number and eligibility.",
            "Itakda sa klinika ang First Patient Encounter. Itanong ang dadalhing ID. Ang klinika ang susuri sa numero at pagiging kuwalipikado sa PhilHealth.",
          )}
        </li>
        <li>
          {translate(
            "Complete the first visit and the YAKAP Empanelment Slip with the provider.",
            "Kumpletuhin ang unang pagbisita at YAKAP Empanelment Slip kasama ang tagapagbigay.",
          )}
        </li>
      </ol>
      <Citation id="clinic" />
      <Insurance t={translate} />
    </Fragment>
  ) : id === "senior" ? (
    <Fragment>
      <h3>
        {translate(
          "Option 1 · Your municipality",
          "Paraan 1 · Sa inyong munisipyo",
        )}
      </h3>
      <p>
        {translate(
          "Complete one PhilHealth Member Registration Form (PMRF). Submit it to the Office for Senior Citizens Affairs (OSCA) where you live. Ask when to collect your member record and card.",
          "Punan ang isang PhilHealth Member Registration Form (PMRF). Isumite sa Office for Senior Citizens Affairs (OSCA) ng inyong bayan. Itanong kung kailan makukuha ang rekord at kard.",
        )}
      </p>
      <h3>
        {translate("Option 2 · PhilHealth office", "Paraan 2 · Sa PhilHealth")}
      </h3>
      <p>
        {translate(
          "Take the completed PMRF with a 1 × 1 photo taken within six months. Present an OSCA-issued senior card or valid government ID. Submit the form and ask about release of your record and card.",
          "Dalhin ang nasagutang PMRF na may 1 × 1 na litratong kuha sa loob ng anim na buwan. Ipakita ang senior card mula sa OSCA o balidong ID ng gobyerno. Isumite ang form at itanong ang pagkuha ng rekord at kard.",
        )}
      </p>
      <Citation id="senior" />
      <Insurance t={translate} />
    </Fragment>
  ) : id === "national" ? (
    <Fragment>
      <ol>
        <li>
          {translate(
            "On the official site, enter the requested information and follow facial verification.",
            "Ilagay sa opisyal na site ang hinihinging detalye at sundin ang pagpapatunay gamit ang mukha.",
          )}
        </li>
        <li>
          {translate(
            "Download only to a device you control. Keep the file private.",
            "I-download lamang sa sariling device. Panatilihing pribado ang file.",
          )}
        </li>
      </ol>
      <Citation id="idsteps" />
    </Fragment>
  ) : id === "work" ? (
    <div className="notice">
      <b>
        {translate(
          "If the job portal won’t open",
          "Kung hindi mabuksan ang portal",
        )}
      </b>
      <br />
      <Citation id="ble" />
    </div>
  ) : null;
}

export function Population({ code: code, t: translate }) {
  let village = community.profiles.find((t) => t.code === code),
    previous = census.people[code],
    share = (100 * village.population) / 60212,
    rank =
      1 +
      community.profiles.filter((e) => e.population > village.population)
        .length,
    similar =
      community.profiles.filter((e) => e.population === village.population)
        .length > 1;
  return (
    <Fragment>
      <Households t={translate} code={code} />
      <details className="tips census16">
        <summary>
          {translate("Compare population", "Ihambing ang populasyon")}
          {" · 2020 / 2024"}
        </summary>
        <p>
          {translate("Census counts", "Bilang sa senso")}
          {" · "}
          {village.name}
        </p>
        <ul>
          <li>
            {translate("May 1, 2020", "Mayo 1, 2020")}
            {" ·"} <b>{previous.toLocaleString("en-PH")}</b>
            {" (Tanauan · 57,455)"}
          </li>
          <li>
            {translate("July 1, 2024", "Hulyo 1, 2024")}
            {" ·"} <b>{village.population.toLocaleString("en-PH")}</b>
            {" (Tanauan · 60,212)"}
          </li>
        </ul>
        <a
          className="source3"
          target="_blank"
          rel="noreferrer"
          href="https://data.humdata.org/dataset/2020-census-total-population-by-barangay_admin4"
        >
          PSA • 2020 CPH via UN OCHA HDX (CC BY) ↗
        </a>
        <p>
          {translate(
            "On 1 July 2024, this barangay accounted for",
            "Noong 1 Hulyo 2024, ang barangay na ito ay may",
          )}{" "}
          <b>{share.toFixed(2)}%</b>{" "}
          {translate(
            "of Tanauan’s 60,212 residents.",
            "ng 60,212 residente ng Tanauan.",
          )}
        </p>
        <p>
          {translate(
            "By population, largest first",
            "Batay sa populasyon, mula sa pinakamalaki",
          )}{" "}
          {"· "}
          <b>
            {rank}
            {" / 54"}
          </b>{" "}
          {similar && translate("(tie)", "(tabla)")}
        </p>
        <p className="fine">
          {translate(
            "Calculated from PSA counts. Equal populations share a rank.",
            "Kinalkula gamit ang datos ng PSA. Magkapareho ang ranggo ng magkasindami.",
          )}
        </p>
        <Citation id="census" />
      </details>
      {census.barrio.includes(code) && (
        <p className="fine history16">
          {translate(
            "On June 18, 1961, RA 3355 converted the sitio of ",
            "Noong Hunyo 18, 1961, ginawang baryo ng RA 3355 ang sitio ng ",
          )}
          {village.name}
          {translate(
            " into a barrio. This date marks the change in status only.",
            ". Pagbabago ng katayuan ang tinutukoy ng petsang ito.",
          )}{" "}
          <a
            className="source3"
            target="_blank"
            rel="noreferrer"
            href="https://issuances-library.senate.gov.ph/legislative-issuance/republic-act-no-3355"
          >
            RA 3355 • §3 ↗
          </a>
        </p>
      )}
    </Fragment>
  );
}
