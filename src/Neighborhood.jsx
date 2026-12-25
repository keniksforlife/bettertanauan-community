import { Fragment } from "preact";
import { districtPdf, schools } from "./local";
import { directories } from "./chapels";
import { SalvadorSchedule } from "./Schedule";
import { Officers } from "./Officers";
import { References, referenceLink, actionLink, Feature } from "./Feature";
import { LocalRow } from "./LocalGuide";
export const info = {
  "0803748040": {
    parish: "assumption",
    road: "Don Pedro Street",
    summary: [
      "Town Hall and the Election Officer are on Real Street. Assumption of Our Lady Parish is on Asuncion Street.",
      "Nasa Real Street ang munisipyo at ang tanggapan ng COMELEC. Nasa Asuncion Street ang Assumption of Our Lady Parish.",
    ],
  },
  "0803748041": {
    parish: "vincent",
    road: "Don Simeon Street",
    summary: [
      "The municipal health office is on the corner of E. Ramos and Real. Tanauan National High School is in Canramos despite its former name, San Roque NHS.",
      "Nasa kanto ng E. Ramos at Real ang tanggapan ng kalusugan ng bayan. Nasa Canramos ang Tanauan National High School kahit San Roque NHS ang dating pangalan nito.",
    ],
  },
  "0803748044": {
    parish: "salvador",
    road: "National Road",
    summary: [
      "Salvador Elementary School is on National Road. The main church of Divine Lord and Savior Parish is here in Salvador. Kiling has a separate chapel listing.",
      "Nasa National Road ang Salvador Elementary School. Narito sa Salvador ang pangunahing simbahan ng Divine Lord and Savior Parish. May hiwalay na tala ng kapilya sa Kiling.",
    ],
  },
};

export const detailed = (e) => Object.hasOwn(info, e);

export const record =
  "https://carloloreto.com.ph/wp-content/uploads/2026/01/ITEM-NO.-09.pdf#page=";

export const venuesPdf =
  "https://www.comelec.gov.ph/php-tpls-attachments/2025NLE/2025NLE_FTSLOCAL/REG8/LEYTE.pdf#page=";

export function Neighborhood({
  id: id,
  name: name,
  population: population,
  category: category,
  t: translate,
  show: show,
  jump: jump,
  part: part,
  school: school,
  venues: venues,
  compare: compare,
  edit: edit,
  pickup: pickup,
  office: office,
}) {
  let isBuntay = id === "0803748040",
    isCanramos = id === "0803748041",
    village = id === "0803748044",
    { parish: parish, road: road, summary: summary } = info[id],
    links = (...e) => (
      <References t={translate}>
        {e.map(([e, t]) => (
          <span key={e}>{referenceLink(e, t)}</span>
        ))}
      </References>
    ),
    references = (e) => {
      let t = schools.find((t) => t.id === e);
      return (
        <Fragment>
          {actionLink("local/school/" + e, t.name + " · " + e, show)}
          {links(
            [t.source, "DepEd • " + t.date],
            ...(t.extra ? [[t.extra, "DepEd • FY 2026, p. 8"]] : []),
          )}
        </Fragment>
      );
    };
  return (
    <article className="profile neighborhood14">
      <Feature
        id={id}
        t={translate}
        show={show}
        part={part}
        jump={jump}
        intro={
          <div className="roque12">
            <div>
              <b>{population.toLocaleString("en-PH")}</b>
              <span>{translate("Residents", "Residente")}</span>
            </div>
            <div>
              <b>{category}</b>
              <span>{translate("PSA classification", "Uri ayon sa PSA")}</span>
            </div>
            <small>
              {"PSA • 2024 POPCEN · "}
              {translate("1 July 2024", "1 Hulyo 2024")}{" "}
              <span>
                {"PSGC "}
                {id}
              </span>
            </small>
          </div>
        }
        items={[
          [
            translate("Overview", "Buod"),
            translate(name + " at a glance", "Tungkol sa " + name),
            <Fragment>
              <p>{translate(summary[0], summary[1])}</p>
              <LocalRow
                id={"local/" + parish}
                t={translate}
                show={show}
                note={
                  isCanramos || village
                    ? translate(
                        "Misa de Gallo and Christmas schedule",
                        "Misa de Gallo at iskedyul sa Pasko",
                      )
                    : translate(
                        "Parish office and baptismal records",
                        "Opisina ng parokya at mga tala ng binyag",
                      )
                }
              />
              {village && <SalvadorSchedule t={translate} where={name} />}
              <h4>{translate("2024 population", "Populasyon noong 2024")}</h4>
              <p>
                {population.toLocaleString("en-PH")}{" "}
                {translate(
                  "of Tanauan’s 60,212 residents lived in",
                  "sa 60,212 na residente ng Tanauan ang nanirahan sa",
                )}{" "}
                {name}.
              </p>
              {compare}
              {links(
                [
                  "https://rsso08.psa.gov.ph/system/files/attachment-dir/2024POPCEN_Tanauan.pdf#page=3",
                  "PSA • 2024 POPCEN, p. 3",
                ],
                [
                  "https://psa.gov.ph/classification/psgc/barangays/0803748000",
                  "PSA • PSGC " + id,
                ],
              )}
            </Fragment>,
          ],
          [
            translate("Services", "Serbisyo"),
            translate("Where to ask", "Saan magtatanong"),
            <Fragment>
              <h4>
                {name}
                {" Barangay Hall"}
              </h4>
              <p>
                {translate(
                  "For a clearance or proof of residence, ask the receiving office which document it accepts. Ask the barangay what to bring and if a fee or waiver applies.",
                  "Para sa clearance o patunay ng paninirahan, alamin muna kung anong dokumento ang tinatanggap ng opisina. Itanong sa barangay kung ano ang dadalhin at kung may bayad o puwedeng malibre.",
                )}
              </p>
              <p className="caution9">
                {translate(
                  "Hall address, hours and contacts are unverified. Confirm before travelling.",
                  "Hindi pa tiyak ang address, oras at kontak ng barangay hall. Magtanong muna bago bumiyahe.",
                )}
              </p>
              {isBuntay && (
                <Fragment>
                  <h4>{translate("Mayor’s Office", "Tanggapan ng Alkalde")}</h4>
                  <p>
                    {translate(
                      "Town Hall, 888 Real Street, Buntay. This address is for municipal business. Ask the barangay separately about its own certificates.",
                      "Munisipyo, 888 Real Street, Buntay. Para ito sa mga transaksiyon sa munisipyo. Sa barangay magtanong tungkol sa mga sertipiko nito.",
                    )}
                  </p>
                  {links([
                    record + "70",
                    translate(
                      "Municipal agreement • p. 70",
                      "Kasunduan ng bayan • p. 70",
                    ),
                  ])}
                </Fragment>
              )}
              {office}
              {isCanramos &&
                links(
                  [
                    "https://ro8.doh.gov.ph/list-of-rural-health-units/",
                    "DOH • Rural Health Units",
                  ],
                  [
                    "https://www.philhealth.gov.ph/partners/providers/facilities/accredited/YAKAP.pdf#page=113",
                    "PhilHealth • YAKAP, 30 Sep 2026, p. 113",
                  ],
                )}
              {village && (
                <Fragment>
                  <h4>
                    {translate(
                      "Cash gifts for older residents",
                      "Tulong pinansiyal sa mga nakatatanda",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "Ask Tanauan’s Office for Senior Citizens Affairs (OSCA) which milestone birthdays qualify under the Expanded Centenarians Act, what proof of age to bring and where to apply. PIA reported awards in Salvador. A past award does not guarantee payment.",
                      "Itanong sa Office for Senior Citizens Affairs (OSCA) ng Tanauan kung anong edad ang saklaw ng Expanded Centenarians Act, anong patunay ng edad ang kailangan at saan maghahain. May mga nakatanggap na sa Salvador ayon sa PIA. Hindi garantisado ang pagbibigay ng tulong.",
                    )}
                  </p>
                  {links(
                    [
                      "https://www.ncsc.gov.ph/eca",
                      "NCSC • Expanded Centenarians Act",
                    ],
                    [
                      "https://pia.gov.ph/news/ncsc-8-distributes-cash-gifts-to-over-4-2k-milestone-aged-seniors-in-e-visayas/",
                      translate(
                        "PIA • Awards in Salvador",
                        "PIA • Pagkakaloob sa Salvador",
                      ),
                    ],
                  )}
                  {actionLink(
                    "senior",
                    translate(
                      "Senior citizen services",
                      "Serbisyo sa senior citizen",
                    ),
                    show,
                  )}
                </Fragment>
              )}
              {pickup}
              {actionLink(
                "services",
                translate("All service guides", "Lahat ng gabay sa serbisyo"),
                show,
              )}
            </Fragment>,
          ],
          [
            translate("Officials", "Mga opisyal"),
            translate("Barangay officials", "Mga opisyal ng barangay"),
            <Fragment>
              <Officers code={id} t={translate} key={id} />
            </Fragment>,
          ],
          [
            translate("Projects", "Proyekto"),
            translate("Project records in " + name, "Mga proyekto sa " + name),
            <Fragment>
              {isBuntay ? (
                <Fragment>
                  <h4>
                    {translate(
                      "Multipurpose building • 2025 program",
                      "Gusaling multipurpose • Programa noong 2025",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "DPWH included a multipurpose building in Buntay in its 2025 program. Ask the barangay about its status before planning to use the building. The program does not show whether it opened.",
                      "Kasama sa programa ng DPWH noong 2025 ang gusaling multipurpose sa Buntay. Hindi nakasaad kung bukas na ito. Magtanong muna sa barangay kung magagamit na ang gusali.",
                    )}
                  </p>
                  {links([
                    "https://www.dpwh.gov.ph/DPWH/sites/default/files/gaa_2025_region_viii.pdf#page=128",
                    "DPWH • FY 2025, p. 128",
                  ])}
                </Fragment>
              ) : isCanramos ? (
                <Fragment>
                  <h4>
                    {translate(
                      "Rural Health Unit • 2026 budget",
                      "Rural Health Unit • Badyet ng 2026",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "The national budget sets aside ₱20 million for rehabilitation of the health unit. It does not say when work will finish or which services are available today.",
                      "Naglaan ang pambansang badyet ng ₱20 milyon para sa pagsasaayos ng health unit. Walang tiyak na petsa ng pagtatapos o tala ng mga serbisyong makukuha ngayon.",
                    )}
                  </p>
                  {links([
                    "https://www.dbm.gov.ph/wp-content/uploads/GAA/GAA2026/DBM-OFFICIAL-GAZETTE-FY-2026_VOLUME-1-C.pdf#page=500",
                    "DBM • FY 2026 GAA, p. 500",
                  ])}
                  <h4>
                    {translate(
                      "Footbridge to San Roque • 2026 plan",
                      "Tulay para sa mga naglalakad papuntang San Roque • Plano ng 2026",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "Leyte’s procurement plan estimates ₱2.98 million for the footbridge. It does not confirm a contract or a usable crossing.",
                      "Tinatayang ₱2.98 milyon ang halaga ng tulay sa plano ng lalawigan. Hindi pa tiyak kung may kontrata o kung maaari nang tumawid.",
                    )}
                  </p>
                  {links([
                    "https://leyteprovince.gov.ph/wp-content/uploads/2026/05/dilg-APP-2026.pdf#page=2",
                    "Leyte • APP 2026, p. 2",
                  ])}
                  <h4>
                    {translate(
                      "Rice enterprise • September 2024",
                      "Negosyo sa bigas • Setyembre 2024",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "DSWD’s registry records a rice enterprise in Canramos. Ask the municipal social welfare office about livelihood programs currently accepting applications.",
                      "May tala ang DSWD ng negosyo sa bigas sa Canramos. Itanong sa tanggapan ng kagalingang panlipunan ng bayan kung aling programang pangkabuhayan ang tumatanggap ngayon ng aplikasyon.",
                    )}
                  </p>
                  {links([
                    "https://fo8.dswd.gov.ph/wp-content/uploads/2024/10/DSWD-FO-VIII_2024_Regional-Registry-of-Accredited-Beneficiary-CSOs_as-of-30-September-2024.xlsx-2024-Accredited-CSOs-1.pdf#page=12",
                    "DSWD VIII • 2024, p. 12",
                  ])}
                </Fragment>
              ) : (
                <Fragment>
                  <h4>
                    {translate(
                      "Drainage and multipurpose building • March 2024",
                      "Daluyan ng tubig at gusaling multipurpose • Marso 2024",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "Leyte’s bid results list ₱1,470,513.37 for improvements in Salvador. The result does not confirm that work ended or the building is open. Ask the barangay before arranging a visit.",
                      "Nakatala sa resulta ng bidding ng Leyte ang ₱1,470,513.37 para sa mga pagpapahusay sa Salvador. Hindi nito pinatutunayang tapos na ang trabaho o bukas na ang gusali. Magtanong muna sa barangay bago pumunta.",
                    )}
                  </p>
                  {links([
                    "https://leyteprovince.gov.ph/wp-content/uploads/2024/04/2024-1st-Quarter-BID-Results-on-Civil-Works.pdf#page=6",
                    translate(
                      "Leyte • Civil works bids, 2024, p. 6",
                      "Leyte • Resulta ng bidding, 2024, p. 6",
                    ),
                  ])}
                </Fragment>
              )}
            </Fragment>,
          ],
          [
            translate("Schools", "Paaralan"),
            translate("Schools in " + name, "Mga paaralan sa " + name),
            <Fragment>
              {school}
              <p>
                <strong>{road}</strong>
                {" ·"}{" "}
                {translate(
                  "School address in the May 2025 record. Ask the school first about enrollment and copies of records.",
                  "Address ng paaralan sa tala noong Mayo 2025. Sa paaralan muna magtanong tungkol sa pagpapatala at pagkuha ng mga rekord.",
                )}
              </p>
              {links(
                [
                  venuesPdf + (village ? "65" : "64"),
                  "COMELEC • 2025, p. " + (village ? "65" : "64"),
                ],
                ...(village
                  ? []
                  : [[districtPdf + "42", "DepEd • FY 2026, p. 42"]]),
              )}
              {isBuntay && (
                <Fragment>
                  <h4>{translate("Private school", "Pribadong paaralan")}</h4>
                  <p>
                    {translate(
                      "Assumption Academy is at the corner of Asuncion and San Martin Streets in Buntay.",
                      "Nasa kanto ng Asuncion at San Martin sa Buntay ang Assumption Academy.",
                    )}
                  </p>
                  {references(404703)}
                </Fragment>
              )}
              {isCanramos && (
                <Fragment>
                  <h4>
                    {translate(
                      "Public secondary schools",
                      "Mga pampublikong high school",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "Use the DepEd ID when asking for records. Both schools are in Canramos. Older records may say LIT Tanauan for the craft school and San Roque NHS for Tanauan National High School.",
                      "Gamitin ang DepEd ID kapag humihingi ng rekord. Parehong nasa Canramos ang mga paaralan. Maaaring LIT Tanauan ang dating tawag sa paaralan ng sining at hanapbuhay at San Roque NHS ang dating pangalan ng Tanauan National High School.",
                    )}
                  </p>
                  {references(303388)}
                  {references(303437)}
                  {links([
                    "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/3376",
                    "RA 7466 • 1992",
                  ])}
                </Fragment>
              )}
              {village && (
                <Fragment>
                  <h4>Tanauan III</h4>
                  <p>
                    {translate(
                      "DepEd gives Salvador as the district delivery address. Confirm the street and hours before bringing documents.",
                      "Salvador ang nakatalang lugar ng paghahatid para sa distrito ng DepEd. Tiyakin muna ang kalye at oras ng opisina bago magdala ng dokumento.",
                    )}
                  </p>
                  {links([
                    "https://www.deped.gov.ph/wp-content/uploads/Annex-B_Allocation-List_2026-B1-CB-007A-1.pdf#page=42",
                    "DepEd • FY 2026, p. 42",
                  ])}
                </Fragment>
              )}
              {actionLink(
                "local/records",
                translate(
                  "Enrollment and school records",
                  "Pagpapatala at mga rekord",
                ),
                show,
              )}
              {venues}
            </Fragment>,
          ],
          [
            translate("Local history", "Kasaysayan"),
            translate("Places and history", "Mga lugar at kasaysayan"),
            <Fragment>
              {isBuntay ? (
                <Fragment>
                  <h4>
                    {translate(
                      "Public plaza • Don Pedro Street",
                      "Liwasang bayan • Don Pedro Street",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "A marker installed on November 4, 1973 honors Jaime C. de Veyra, the first Filipino governor of Leyte (1906–1907).",
                      "Pinararangalan ng panandang inilagay noong Nobyembre 4, 1973 si Jaime C. de Veyra, ang unang Pilipinong gobernador ng Leyte (1906–1907).",
                    )}
                  </p>
                  {links([
                    "https://philhistoricsites.nhcp.gov.ph/registry_database/jaime-c-de-veyra/",
                    "NHCP • Jaime C. de Veyra",
                  ])}
                  <h4>
                    {translate(
                      "Yolanda memorial wall",
                      "Pader ng paggunita sa Yolanda",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "In November 2022, the community gathered at the memorial wall to remember those who died during Yolanda nine years earlier.",
                      "Noong Nobyembre 2022, nagtipon ang mga residente sa pader ng paggunita para alalahanin ang mga nasawi sa Yolanda siyam na taon na ang nakalipas.",
                    )}
                  </p>
                  {links([
                    "https://mirror.pia.gov.ph/news/2022/11/09/pia-chief-joins-tanauananons-on-9th-yolanda-commemoration",
                    "PIA • 9 Nov 2022",
                  ])}
                  <h4>Our Lady of Fatima Shrine</h4>
                  <p>
                    {translate(
                      "A 2014 bulletin of the Sanctuary of Fátima mentions the shrine in Buntay. Its present condition, affiliation and visiting hours are unconfirmed.",
                      "Binanggit sa pahayagan ng Santuwaryo ng Fátima noong 2014 ang dambana sa Buntay. Hindi pa tiyak ang kalagayan nito, kung kanino ito sakop o ang oras ng pagdalaw.",
                    )}
                  </p>
                  {links([
                    "https://www.fatima.pt/en/download?file=https%3A%2F%2Fwww.fatima.pt%2Ffiles%2Fupload%2Ffatima_luz_e_paz_1%2FFLP041_2014-05-13_EN.pdf#page=5",
                    "Fátima • 2014, p. 5",
                  ])}
                </Fragment>
              ) : isCanramos ? (
                <Fragment>
                  <h4>Canramos Civic Center</h4>
                  <p>
                    {translate(
                      "PIA named the center as a venue in a January 2023 report. Ask the barangay about current events and opening hours.",
                      "Binanggit ng PIA ang sentro bilang lugar ng pagtitipon noong Enero 2023. Itanong sa barangay ang mga kasalukuyang gawain at oras ng pagbubukas.",
                    )}
                  </p>
                  {links([
                    "https://mirror.pia.gov.ph/news/2023/01/31/ntc-pushes-for-sim-registration-in-more-remote-areas",
                    "PIA • 31 Jan 2023",
                  ])}
                  <h4>
                    {translate(
                      "Pottery and bamboo furniture",
                      "Pagpapalayok at muwebles na kawayan",
                    )}
                  </h4>
                  <p>
                    {translate(
                      "Municipal planning records from 2024 and 2025 mention Canramos potters. A 2013 study describes families making bamboo furniture at home. These records give no current workshop or sales hours.",
                      "Binanggit sa mga plano ng bayan noong 2024 at 2025 ang mga magpapalayok ng Canramos. Inilarawan sa pag-aaral noong 2013 ang mga pamilyang gumagawa ng muwebles na kawayan sa bahay. Walang nakasaad na kasalukuyang oras ng pagawaan o bentahan.",
                    )}
                  </p>
                  {links(
                    [
                      "https://carloloreto.com.ph/wp-content/uploads/2024/05/ITEM-NO.-01-May-14-2024.pdf#page=54",
                      "MDC • 2024, p. 54",
                    ],
                    [
                      "https://carloloreto.com.ph/wp-content/uploads/2025/12/ITEM-NO.-04-2.pdf#page=2",
                      "MDC • 2025, p. 2",
                    ],
                    [
                      "https://library.pcw.gov.ph/wp-content/uploads/2020/12/PCW-The-GREAT-Women-Project-Addressing-Gender-and-Enterprise-Challenges-of-the-Bamboo-Craft-Industry-in-Leyte-Utilization-of-Gender-Responsive-Value-Chain-Analysis-Findings-January-2013.pdf#page=2",
                      "Philippine Commission on Women • 2013, p. 2",
                    ],
                  )}
                </Fragment>
              ) : (
                <Fragment>
                  <h4>Divine Lord and Savior Parish</h4>
                  <p>
                    {translate(
                      "The Salvador mission station opened on June 2, 2004 and became a quasi-parish a year later. The church was rebuilt by August 2016. Salvador became a full parish in November 2017.",
                      "Itinatag ang misyon sa Salvador noong Hunyo 2, 2004 at naging quasi-parish makalipas ang isang taon. Natapos ang muling pagtatayo ng simbahan noong Agosto 2016. Naging ganap na parokya ang Salvador noong Nobyembre 2017.",
                    )}
                  </p>
                  <p>
                    {translate(
                      "For an older baptism, give the chapel name and approximate year to the parish and ask where the original register is kept.",
                      "Para sa matagal nang binyag, sabihin sa parokya ang pangalan ng kapilya at tinatayang taon. Itanong kung nasaan ang orihinal na rehistro.",
                    )}
                  </p>
                  {links([
                    directories.salvador.url,
                    translate(
                      "Archdiocese of Palo • Undated parish history",
                      "Arkidiyosesis ng Palo • Kasaysayan ng parokya, walang petsa",
                    ),
                  ])}
                  {actionLink(
                    "local/chapels",
                    translate("Find a chapel", "Maghanap ng kapilya"),
                    show,
                  )}
                </Fragment>
              )}
            </Fragment>,
          ],
          [
            translate("Sources", "Mga sanggunian"),
            translate("Dates and corrections", "Mga petsa at pagwawasto"),
            <Fragment>
              <p>
                {translate(
                  "Reviewed December 15, 2026 (Philippine time). The links under each entry show where the details came from. Confirm current schedules with the office before visiting.",
                  "Sinuri noong Disyembre 15, 2026 (oras sa Pilipinas). Nasa ilalim ng bawat tala ang mga pinagmulan ng impormasyon. Tiyakin sa opisina ang kasalukuyang iskedyul bago pumunta.",
                )}
              </p>
              {edit}
            </Fragment>,
          ],
        ]}
      />
    </article>
  );
}
