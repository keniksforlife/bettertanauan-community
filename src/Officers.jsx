import households from "../data/places.json";
import community from "../data/community.json";
const directoryURL = "https://dilg.gov.ph/barangay-officials-directory/index";
const masterlistURL = "https://bis.dilg.gov.ph/bops/default/master?psgc=08";
const reviewed =
  typeof __OFFICER_REVIEW__ === "undefined" ? null : __OFFICER_REVIEW__;

export function Officers({ code, t }) {
  const place = community.profiles.find((b) => b.code === code).name;
  const row = reviewed?.records[code];
  return (
    <section className="officials17">
      <strong>
        {t("Barangay officials", "Mga opisyal ng barangay")} · {place}
      </strong>
      {row && (
        <div className="reviewed-roles">
          <p>
            {t("Directory checked", "Sinuri ang direktoryo noong")}{" "}
            {reviewed.checked}
          </p>
          <dl>
            {[row.chair, ...row.council].map(
              (name, i) =>
                name && (
                  <div key={i}>
                    <dt>
                      {[
                        "Punong Barangay",
                        t("Secretary", "Kalihim"),
                        t("Treasurer", "Ingat-yaman"),
                        t("SK chair", "Tagapangulo ng SK"),
                      ][i] || "Kagawad"}
                    </dt>
                    <dd>{name}</dd>
                  </div>
                ),
            )}
          </dl>
        </div>
      )}
      <p>
        {t(
          "Look up the punong barangay and council members in the DILG directory. Choose Region VIII, Leyte, Tanauan, then ",
          "Hanapin ang punong barangay at mga kagawad sa direktoryo ng DILG. Piliin ang Region VIII, Leyte, Tanauan, saka ang ",
        )}
        <b>{place}</b>.
      </p>
      <a
        className="source3"
        href={directoryURL}
        target="_blank"
        rel="noreferrer"
      >
        {t("DILG barangay directory", "Direktoryo ng mga barangay ng DILG")} ↗
      </a>
      <p>
        {t(
          "Before requesting a certificate, ask the barangay secretary who can sign it. If the directory is unavailable, check the regional list or ask at the barangay hall.",
          "Bago humingi ng sertipiko, itanong sa kalihim ng barangay kung sino ang maaaring lumagda. Kung hindi mabuksan ang direktoryo, tingnan ang listahan ng rehiyon o magtanong sa barangay hall.",
        )}
      </p>
      <a
        className="source3"
        href={masterlistURL}
        target="_blank"
        rel="noreferrer"
      >
        {t(
          "DILG · Region VIII list (XLSX)",
          "DILG · Listahan ng Region VIII (XLSX)",
        )}{" "}
        ↗
      </a>
    </section>
  );
}

export function Households({ code: code, t: translate }) {
  return (
    <div className="fine">
      <b>
        {households[code][0].toLocaleString("en-PH")}{" "}
        {translate("households", "sambahayan")}
      </b>{" "}
      ·{" "}
      <a
        className="source3"
        target="_blank"
        rel="noreferrer"
        href="https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__1A__PO_2024/0081A6DTPH7.px/"
      >
        {"PSA • "}
        {translate("July 1, 2024", "Hulyo 1, 2024")}
        {" ↗"}
      </a>
    </div>
  );
}
