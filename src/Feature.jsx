import { Fragment, h } from "preact";
import { profileSections, route } from "./routes";
import { vicariate, localChapel } from "./chapels";
import {
  ArrowUpRight,
  ArrowUp,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  Landmark,
  MapPin,
  School,
  Users,
} from "lucide-react";
import { Schedule } from "./Schedule";
import { Officers } from "./Officers";
import { ChapelLink, Chancery } from "./ChapelGuide";
export function References({ t: translate, children: children }) {
  return (
    <div className="refs13">
      <strong>{translate("Sources", "Mga sanggunian")}</strong>
      <div>{children}</div>
    </div>
  );
}

export function externalLink(url, title) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="external13">
      {title} <ArrowUpRight size={16} aria-hidden={true} />
    </a>
  );
}

export function referenceLink(url, title) {
  return (
    <a className="evidence12" target="_blank" rel="noreferrer" href={url}>
      {title} <ArrowUpRight size={15} aria-hidden={true} />
    </a>
  );
}

export function actionLink(id, label, show) {
  return (
    <button className="action12" data-local-link={id} onClick={() => show(id)}>
      {label}
      <ChevronRight size={17} aria-hidden={true} />
    </button>
  );
}

export function Feature({
  id: id,
  t: translate,
  jump: jump,
  part: part,
  intro: intro,
  items: items,
}) {
  let o =
      id === "local/assumption"
        ? [MapPin, Clock, FileText, Landmark, CalendarDays, BookOpen]
        : [MapPin, FileText, Users, Landmark, School, Clock, BookOpen],
    s = (t, i) => (
      <a
        href={route(id + (t ? "/" + t : ""))}
        aria-current={t === part ? "location" : void 0}
        onClick={(e) => {
          e.metaKey ||
            e.ctrlKey ||
            e.altKey ||
            e.shiftKey ||
            (e.preventDefault(), jump(t));
        }}
      >
        {i}
      </a>
    );
  return (
    <div className="feature12">
      <div className="intro12">{intro}</div>
      <div className="reading12">
        <nav aria-label={translate("On this page", "Sa pahinang ito")}>
          <strong>{translate("On this page", "Sa pahinang ito")}</strong>
          <div>
            {items.map(([t], n) => {
              let r = profileSections[id][n],
                i = o[n];
              return (
                <div key={r}>
                  {s(
                    r,
                    <Fragment>
                      {h(i, {
                        size: 18,
                        "aria-hidden": true,
                      })}
                      {t}
                    </Fragment>,
                  )}
                </div>
              );
            })}
          </div>
        </nav>
        <div className="body12">
          {items.map(([n, r, i], a) => {
            let o = profileSections[id][a];
            return (
              <section
                className="topic12"
                aria-labelledby={"topic-" + o}
                key={o}
              >
                <h3 id={"topic-" + o} tabIndex={-1}>
                  {r}
                </h3>
                {i}
                <div className="up12">
                  {s(
                    "",
                    <Fragment>
                      <ArrowUp size={16} aria-hidden={true} />
                      {translate("Back to top", "Bumalik sa itaas")}
                    </Fragment>,
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const parishFacebook = "https://www.facebook.com/AOLPTanauanLeyte/";

export const townHistory =
  "https://carloloreto.com.ph/wp-content/uploads/2025/03/ITEM-NO.-40.pdf#page=18";

export function AssumptionPage(props) {
  let { t, show: show } = props,
    openGuide = (e, t) => actionLink(e, t, show);
  return (
    <Feature
      {...props}
      id="local/assumption"
      intro={
        <div className="church12">
          <div>
            <b>
              <MapPin size={18} aria-hidden={true} />
              {" Buntay, Tanauan, Leyte"}
            </b>
            <p>
              {t(
                "The Jesuits built the church in 1704. The parish celebrates its feast on August 15.",
                "Itinayo ng mga Heswita ang simbahan noong 1704. Agosto 15 ang pista ng parokya.",
              )}
            </p>
            <a
              className="external13"
              href={route("local/assumption/mass")}
              onClick={(t) => {
                t.ctrlKey ||
                  t.metaKey ||
                  t.shiftKey ||
                  t.altKey ||
                  (t.preventDefault(), props.jump("mass"));
              }}
            >
              <CalendarDays size={20} aria-hidden={true} />
              {t("Simbang Gabi 2026 schedule", "Iskedyul ng Simbang Gabi 2026")}
            </a>
          </div>
        </div>
      }
      items={[
        [
          t("Visit", "Pagpunta"),
          t("Finding the church", "Paano pumunta sa simbahan"),
          <Fragment>
            <p>
              {t(
                "The parish lists Asuncion Street, Barangay Buntay, Tanauan, Leyte. Look for the bell tower beside the main façade. The map shows the church building. Ask the parish which entrance to use for the office or step-free access.",
                "Asuncion Street, Barangay Buntay, Tanauan, Leyte ang address na inilathala ng parokya. Hanapin ang kampanaryo sa tabi ng harapan. Gusali ng simbahan ang nakikita sa mapa. Itanong sa parokya kung saan ang pasukan ng opisina o kung saan makakapasok nang walang hagdan.",
              )}
            </p>
            {externalLink(
              "https://www.openstreetmap.org/way/340800620",
              t(
                "View the church on OpenStreetMap",
                "Tingnan ang simbahan sa OpenStreetMap",
              ),
            )}
            {openGuide(
              "0803748040",
              t("Barangay Buntay profile", "Tala ng Barangay Buntay"),
            )}
            <h4>
              {t(
                "Published parish contacts",
                "Mga kontak na inilathala ng parokya",
              )}
            </h4>
            <p>
              <strong>0995 404 9155</strong>
              <br />
              assumptionofourladyparish@gmail.com
            </p>
            <p>
              {t(
                "Confirm office hours before visiting. Do not send IDs or certificates in an initial inquiry.",
                "Itanong muna kung kailan bukas ang opisina. Huwag magpadala ng ID o sertipiko sa unang pagtatanong.",
              )}
            </p>
            <References t={t}>
              {referenceLink(
                parishFacebook,
                t(
                  "Parish page • Address and contacts",
                  "Pahina ng parokya • Address at mga kontak",
                ),
              )}
            </References>{" "}
          </Fragment>,
        ],
        [
          t("Mass times", "Oras ng Misa"),
          t(
            "Simbang Gabi and Misa de Gallo 2026",
            "Simbang Gabi at Misa de Gallo 2026",
          ),
          <Fragment>
            <Schedule t={t} show={show} mode="parish" />
            <h4>{localChapel.title}</h4>
            <p>
              {t(
                "A local contributor confirmed that the chapel in Barangay San Roque belongs to this parish. The Christmas poster names the barangay only. Confirm the exact venue with the parish.",
                "Ayon sa lokal na ulat, sakop ng parokyang ito ang kapilya sa Barangay San Roque. Barangay lang ang nasa paskil ng Misa sa Pasko. Itanong sa parokya ang eksaktong lugar.",
              )}
            </p>
            {openGuide(
              localChapel.id,
              t("Sr. San Roque Chapel details", "Tala ng Sr. San Roque Chapel"),
            )}
            <h4>{t("Regular Masses", "Mga regular na Misa")}</h4>
            <p className="notice12">
              {t(
                "Published schedules differ. Regular weekday and Sunday Mass times are unconfirmed.",
                "Magkakaiba ang nakalathalang iskedyul. Hindi pa tiyak ang regular na oras ng Misa sa karaniwang araw at Linggo.",
              )}
            </p>
            <p>
              {t(
                "Before traveling, check the date, time and venue in the latest parish notice. A chapel may have its own schedule.",
                "Bago bumiyahe, tingnan ang petsa, oras at lugar sa pinakabagong anunsiyo ng parokya. Maaaring iba ang iskedyul sa kapilya.",
              )}
            </p>
            {externalLink(
              parishFacebook,
              t(
                "Check notices on Facebook",
                "Tingnan ang mga anunsiyo sa Facebook",
              ),
            )}
            <h4>
              {t(
                "From the archive • 15 August 2026",
                "Mula sa arkibo • 15 Agosto 2026",
              )}
            </h4>
            <p>
              {t(
                "The parish announced a 9:30 a.m. Mass on August 15, 2026 for the feast of the Assumption. That date has passed. The replay gives no schedule for future Masses.",
                "Nag-anunsiyo ang parokya ng Misa nang 9:30 ng umaga noong Agosto 15, 2026 para sa pista ng Asuncion. Tapos na ang pistang iyon. Walang iskedyul ng susunod na Misa sa rekording.",
              )}
            </p>
            {externalLink(
              "https://www.youtube.com/watch?v=2pQ8EuvtGMA",
              t(
                "Watch the recorded feast Mass on YouTube",
                "Panoorin sa YouTube ang Misa noong pista",
              ),
            )}
            <References t={t}>
              {referenceLink(
                "https://aol-tanauan.com/",
                t(
                  "Parish website • 2026 feast",
                  "Website ng parokya • Pista noong 2026",
                ),
              )}
            </References>
          </Fragment>,
        ],
        [
          t("Records", "Mga rekord"),
          t(
            "Parish office and certificates",
            "Opisina ng parokya at mga sertipiko",
          ),
          <Fragment>
            <h4>
              {t(
                "How to request a baptismal certificate",
                "Paano humingi ng sertipiko ng binyag",
              )}
            </h4>
            <p>
              {t(
                "Start with the parish that recorded the baptism. The same principle applies to confirmation and church marriage records. For a civil birth certificate, go to the civil registrar or PSA.",
                "Sa parokyang nagtala ng binyag humingi ng kopya. Ganoon din sa tala ng kumpil o kasal sa simbahan. Sa civil registrar o PSA naman humingi ng birth certificate.",
              )}
            </p>
            <ol>
              <li>
                {t(
                  "Find the register. If you were baptized at a chapel, give the parish the chapel name and approximate year. Ask who kept its register then, even if you now live in Buntay.",
                  "Alamin kung nasaan ang rehistro. Kung sa kapilya ka bininyagan, sabihin sa parokya ang pangalan ng kapilya at tinatayang taon. Itanong kung sino ang nagtala noon, kahit sa Buntay ka nakatira ngayon.",
                )}
              </li>
              <li>
                {t(
                  "Prepare the full name used at baptism and the date and place, as closely as you remember. Parents’ or sponsors’ names can help the office distinguish similar entries.",
                  "Ihanda ang buong pangalang ginamit sa binyag, lugar at tinatayang petsa. Makatutulong ang pangalan ng mga magulang o ninong at ninang kung may kapangalan ka.",
                )}
              </li>
              <li>
                {t(
                  "Tell the parish office what the copy is for. If another person will collect it, say who before making the trip.",
                  "Sabihin sa opisina ng parokya kung para saan ang kopya. Kung ibang tao ang kukuha, sabihin kung sino bago bumiyahe.",
                )}
              </li>
              <li>
                {t(
                  "When you collect the copy, check the spelling, date and place. Point out any discrepancy to the office before leaving.",
                  "Pagkuha ng kopya, suriin ang baybay ng pangalan, petsa at lugar. Ipaalam ang anumang pagkakaiba bago umalis.",
                )}
              </li>
            </ol>
            <h4>
              {t(
                "Questions for the Assumption parish office",
                "Mga tanong sa opisina ng parokya",
              )}
            </h4>
            <p className="notice12">
              {t(
                "These are preparation tips. The parish’s current requirements, hours, fees and release times are unconfirmed.",
                "Gabay ito sa paghahanda. Hindi pa tiyak ang mga hinihingi ng parokya, oras ng opisina, bayad at tagal ng pagproseso.",
              )}
            </p>
            <ul>
              <li>
                {t(
                  "Which ID should I bring? Does a representative need written authorization and an ID?",
                  "Anong ID ang dadalhin ko? Kailangan ba ng kinatawan ang sulat ng pahintulot at ID?",
                )}
              </li>
              <li>
                {t(
                  "Is there a fee? How much is it, and how long will it take to issue the copy?",
                  "May bayad ba at magkano? Gaano katagal bago makuha ang kopya?",
                )}
              </li>
              <li>
                {t(
                  "Do I need an appointment? Who may pick it up, where and during which office hours?",
                  "Kailangan bang magpa-iskedyul? Sino ang puwedeng kumuha, saan at anong oras bukas ang opisina?",
                )}
              </li>
            </ul>{" "}
            <Chancery t={t} />
            <p>
              <b>{t("Getting married?", "Ikakasal?")}</b>{" "}
              {t(
                "Ask the parish handling your wedding whether it needs a recently issued baptismal certificate with annotations, and how recent it must be.",
                "Itanong sa parokya ng kasal kung kailangan ang bagong sertipiko ng binyag na may anotasyon at kung gaano ito dapat kabago.",
              )}
            </p>
            <p>
              {t(
                "An annotated copy can include later entries such as confirmation or marriage. Ask the parish holding the register to check the entry.",
                "Maaaring kasama sa kopyang may anotasyon ang mga sumunod na tala tulad ng kumpil o kasal. Sa parokyang may hawak ng rehistro ipasuri kung ano ang nakatala.",
              )}
            </p>
            {openGuide(
              "local/baptism",
              t(
                "Baptismal certificate and chapel records",
                "Sertipiko ng binyag at tala sa kapilya",
              ),
            )}
            {openGuide(
              "birth",
              t(
                "For a civil birth certificate, see the PSA guide",
                "Para sa sertipiko ng kapanganakan, tingnan ang gabay sa PSA",
              ),
            )}
            <References t={t}>
              {referenceLink(
                "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib2-cann460-572_en.html",
                t(
                  "Vatican • Parish registers, Can. 535",
                  "Vatican • Mga rehistro ng parokya, Can. 535",
                ),
              )}
              {referenceLink(
                "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib4-cann834-878_en.html",
                t(
                  "Vatican • Baptism entries, Can. 877–878",
                  "Vatican • Tala ng binyag, Can. 877–878",
                ),
              )}
            </References>
          </Fragment>,
        ],
        [
          t("History", "Kasaysayan"),
          t(
            "The church through the years",
            "Mga yugto sa kasaysayan ng simbahan",
          ),
          <Fragment>
            <dl className="timeline12">
              {[
                [
                  "1704",
                  t(
                    "The Jesuits built the church.",
                    "Itinayo ng mga Heswita ang simbahan.",
                  ),
                ],
                [
                  "1768–1843",
                  t(
                    "The Augustinians administered the parish.",
                    "Pinangasiwaan ng mga Agustino ang parokya.",
                  ),
                ],
                [
                  "1850–1860",
                  t(
                    "Fr. Francisco de Paula Marquez added a crosswise wing and a stone wall with a watchtower at each corner.",
                    "Nagpagawa si Padre Francisco de Paula Marquez ng pahalang na bahagi ng simbahan at pader na bato na may bantayan sa bawat sulok.",
                  ),
                ],
                [
                  "1897",
                  t(
                    "The church survived a storm and tidal wave.",
                    "Nakaligtas ang simbahan sa bagyo at malaking alon.",
                  ),
                ],
                [
                  "1949",
                  t(
                    "The Philippine Historical Committee installed the marker that records this history.",
                    "Inilagay ng Philippine Historical Committee ang panandang nagsasalaysay ng kasaysayang ito.",
                  ),
                ],
                [
                  "2021",
                  t(
                    "The church appeared on the list of Jubilee churches for 500 years of Christianity in the Philippines.",
                    "Kasama ang simbahan sa talaan ng mga simbahang Jubileo para sa ika-500 taon ng Kristiyanismo sa Pilipinas.",
                  ),
                ],
                [
                  "2023",
                  t(
                    "The archdiocesan chancery listed the parish in the Palo Vicariate.",
                    "Nakalista ang parokya sa Bikarya ng Palo sa liham ng arkidiyosesis.",
                  ),
                ],
              ].map(([e, t]) => (
                <div key={e}>
                  <dt>{e}</dt>
                  <dd>{t}</dd>
                </div>
              ))}
            </dl>
            <p>
              {t(
                "The 2025 municipal profile describes Mexican terracotta Stations of the Cross, a restored pulpit and a restored rectory. Ask the parish before visiting interior areas.",
                "Binanggit sa tala ng bayan noong 2025 ang mga Estasyon ng Krus na terracotta mula sa Mexico, ang ipinanumbalik na pulpito at ang inayos na kumbento. Magpaalam muna sa parokya bago pumasok.",
              )}
            </p>
            <References t={t}>
              {referenceLink(
                vicariate,
                t(
                  "Palo chancery • 2023, p. 2 (PDF)",
                  "Kansilyeriya ng Palo • 2023, p. 2 (PDF)",
                ),
              )}
              {referenceLink(
                "https://philhistoricsites.nhcp.gov.ph/registry_database/church-of-tanauan-leyte/",
                t(
                  "NHCP • Church of Tanauan, 1949 marker",
                  "NHCP • Pananda ng simbahan, 1949",
                ),
              )}
              {referenceLink(
                "https://nhcphistoricsites.blogspot.com/2011/11/church-of-tanauan-leyte.html",
                t("NHCP • Marker text, 2011", "NHCP • Teksto ng pananda, 2011"),
              )}
              {referenceLink(
                townHistory,
                t(
                  "Tanauan municipal profile • 2025, p. 18 (PDF)",
                  "Tala ng bayan ng Tanauan • 2025, p. 18 (PDF)",
                ),
              )}
              {referenceLink(
                "https://archdioceseofpalo.org/wp-content/uploads/2021/03/LIST-OF-JUBILEE-CHURCHES-FOR-THE-500-YOC-CELEBRATION-final-list.pdf#page=11",
                t(
                  "Jubilee churches • 2021, p. 11 (PDF)",
                  "Mga simbahan ng Jubileo • 2021, p. 11 (PDF)",
                ),
              )}
            </References>
          </Fragment>,
        ],
        [
          t("Fiesta", "Pista"),
          t("Pasaka and the parish feast", "Pasaka at pista ng parokya"),
          <Fragment>
            <p>
              {t(
                "Pasaka traditionally takes place on August 14. Street dancers honor Our Lady of the Assumption. August 15 is the parish feast and Tanauan Day, a special nonworking public holiday in Tanauan, Leyte under RA 7689. The next program and Mass times are unconfirmed.",
                "Karaniwang Agosto 14 ang Pasaka. Nagpupugay ang mga mananayaw sa Mahal na Birhen ng Asuncion. Agosto 15 ang pista ng parokya at Araw ng Tanauan, isang espesyal na araw na walang pasok sa Tanauan, Leyte ayon sa RA 7689. Hindi pa tiyak ang susunod na programa at oras ng Misa.",
              )}
            </p>
            {openGuide(
              "local/festivals",
              t(
                "August celebrations in Tanauan",
                "Mga pagdiriwang sa Agosto sa Tanauan",
              ),
            )}
            <References t={t}>
              {referenceLink(
                townHistory,
                t(
                  "Tanauan municipal profile • 2025, p. 18 (PDF)",
                  "Tala ng bayan ng Tanauan • 2025, p. 18 (PDF)",
                ),
              )}
              {referenceLink(
                "https://lawphil.net/statutes/repacts/ra1994/ra_7689_1994.html",
                "RA 7689 • Tanauan Day, 1994",
              )}
            </References>
          </Fragment>,
        ],
        [
          t("Sources", "Sanggunian"),
          t("What the records confirm", "Ano ang pinatutunayan ng mga tala"),
          <Fragment>
            <p>
              {t(
                "The 1949 marker dates the church to 1704. The 2021 Jubilee list records a designation for that celebration only. Neither establishes today’s services or office hours.",
                "Ayon sa pananda noong 1949, itinayo ang simbahan noong 1704. Para sa pagdiriwang noong 2021 ang pagkakasama sa talaan ng mga simbahang Jubileo. Walang kasalukuyang oras ng Misa o opisina sa mga talang ito.",
              )}
            </p>
            <References t={t}>
              {referenceLink(
                "https://philhistoricsites.nhcp.gov.ph/registry_database/church-of-tanauan-leyte/",
                t(
                  "NHCP • Church of Tanauan, 1949 marker",
                  "NHCP • Pananda ng simbahan, 1949",
                ),
              )}
              {referenceLink(
                "https://archdioceseofpalo.org/wp-content/uploads/2021/03/LIST-OF-JUBILEE-CHURCHES-FOR-THE-500-YOC-CELEBRATION-final-list.pdf#page=11",
                t(
                  "Jubilee churches • 2021, p. 11 (PDF)",
                  "Mga simbahan ng Jubileo • 2021, p. 11 (PDF)",
                ),
              )}
            </References>{" "}
            <p className="fine">
              {t(
                "Sources reviewed 15 Dec 2026 (PHT)",
                "Sinuri ang mga sanggunian noong 15 Dis 2026 (PHT)",
              )}
            </p>
          </Fragment>,
        ],
      ]}
    />
  );
}

export const evsu =
  "https://www.evsu.edu.ph/wp-content/uploads/2025/10/2025-MOA-Brgy.-San-Roque-Tanauan-Leyte-CREATE-PROGRAM.pdf#page=1";

export function SanRoquePage(props) {
  let {
      t,
      show: show,
      school: school,
      pickup: pickup,
      venues: venues,
      compare: compare,
      population: population,
      edit: edit,
    } = props,
    openGuide = (e, t) => actionLink(e, t, show);
  return (
    <article className="profile">
      <Feature
        {...props}
        id="0803748046"
        intro={
          <div className="roque12">
            <div>
              <b>{population.toLocaleString("en-PH")}</b>
              <span>{t("Residents", "Residente")}</span>
            </div>
            <div>
              <b>{t("3rd", "Ika-3")}</b>
              <span>{t("By population", "Sa populasyon")}</span>
            </div>
            <div>
              <b>54</b>
              <span>{t("Barangays in town", "Barangay sa bayan")}</span>
            </div>
            <small>
              {"PSA • 2024 POPCEN · "}
              {t("1 July 2024", "1 Hulyo 2024")}
            </small>
          </div>
        }
        items={[
          [
            t("Overview", "Buod"),
            t("San Roque at a glance", "Tungkol sa San Roque"),
            <Fragment>
              <p>
                {t(
                  "San Roque is one of Tanauan’s coastal barangays. It is home to Tanauan Public Market and San Roque Elementary School.",
                  "Ang San Roque ay isa sa mga barangay sa baybayin ng Tanauan. Dito matatagpuan ang Tanauan Public Market at San Roque Elementary School.",
                )}
              </p>
              <dl className="timeline12">
                <div>
                  <dt>{t("2024 population", "Populasyon noong 2024")}</dt>
                  <dd>
                    {population.toLocaleString("en-PH")}{" "}
                    {t("of 60,212 in Tanauan", "sa 60,212 sa Tanauan")}
                  </dd>
                </div>
                <div>
                  <dt>{t("PSA classification", "Uri ayon sa PSA")}</dt>
                  <dd>Rural</dd>
                </div>
                <div>
                  <dt>PSGC</dt>
                  <dd>
                    <code>0803748046</code>
                  </dd>
                </div>
              </dl>
              {compare}
              <p>
                {t(
                  "The PSA name is San Roque, Tanauan, Leyte. “San Roque (Pob.)” is a directory alias for the same barangay. In the 2024 census it ranked third of Tanauan’s 54 barangays by population.",
                  "San Roque, Tanauan, Leyte ang nasa tala ng PSA. Iisang barangay ang San Roque at “San Roque (Pob.)” sa direktoryo. Pangatlo ito sa 54 barangay ng Tanauan sa dami ng residente noong senso ng 2024.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://psa.gov.ph/classification/psgc/barangays/0803748000",
                  t(
                    "PSA • Barangays of Tanauan, Leyte",
                    "PSA • Mga barangay ng Tanauan, Leyte",
                  ),
                )}
                {referenceLink(
                  "https://rsso08.psa.gov.ph/system/files/attachment-dir/2024POPCEN_Tanauan.pdf#page=2",
                  t(
                    "PSA • 2024 POPCEN, Tanauan, p. 2 (PDF)",
                    "PSA • Senso ng Tanauan, 2024, p. 2 (PDF)",
                  ),
                )}
              </References>
              <ChapelLink c={localChapel} show={show} t={t} />
              <Schedule t={t} show={show} mode="village" />{" "}
            </Fragment>,
          ],
          [
            t("Services", "Serbisyo"),
            t(
              "What to ask at the barangay hall",
              "Mga tanong sa barangay hall",
            ),
            <Fragment>
              <p className="notice12">
                {t(
                  "A 2022 bid notice identifies San Roque Barangay Hall. A community map places it on Rizal Street. Confirm the entrance locally. The phone, hours and fees are unverified.",
                  "Nasa abiso ng bidding noong 2022 ang San Roque Barangay Hall. Sa Rizal Street ito ayon sa mapa ng komunidad. Tiyakin ang pasukan sa barangay. Hindi pa tiyak ang telepono, oras at bayad.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://notices.philgeps.gov.ph/GEPSNONPILOT/Tender/PrintableBidNoticeAbstractUI.aspx?refid=9051642",
                  "PhilGEPS • 2022",
                )}
                {referenceLink(
                  "https://www.openstreetmap.org/way/246053380",
                  t("Community map • 2025", "Mapa ng komunidad • 2025"),
                )}
              </References>
              <h4>
                {t(
                  "Clearance, residency or indigency?",
                  "Clearance, patunay ng tirahan o indigency?",
                )}
              </h4>
              <p>
                {t(
                  "Ask the receiving office which certificate it needs. Ask the San Roque barangay secretary what proof to bring, whether you must appear in person, what fee or waiver applies and when to pick it up.",
                  "Itanong sa tatanggap na opisina kung aling sertipiko ang kailangan. Tanungin ang kalihim ng San Roque kung anong katibayan ang dadalhin, kung dapat personal na pumunta, kung may bayad o puwedeng malibre at kailan makukuha ang sertipiko.",
                )}
              </p>
              <p>
                {t(
                  "For some AICS cases, DSWD accepts proof of residency or indigency. Ask which one applies before requesting it.",
                  "Sa ilang kaso ng AICS, tinatanggap ng DSWD ang katibayan ng paninirahan o pagiging indigent. Itanong muna kung alin ang kailangan.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://fo8.dswd.gov.ph/cis-assistance-requirements/",
                  t(
                    "DSWD VIII • AICS documents",
                    "DSWD VIII • Mga dokumento para sa AICS",
                  ),
                )}
              </References>
              <BusinessPermit t={t} />
              {openGuide(
                "business",
                t(
                  "Business registration and permits",
                  "Pagpaparehistro at permit sa negosyo",
                ),
              )}
              <h4>
                {t(
                  "Applying for your first job",
                  "Unang paghahanap ng trabaho",
                )}
              </h4>
              <Jobseeker t={t} />
              {openGuide(
                "work",
                t("Find jobs in Leyte", "Maghanap ng trabaho sa Leyte"),
              )}
              <h4>{t("Crisis assistance", "Tulong sa krisis")}</h4>
              <p>
                {t(
                  "For municipal aid, start with Tanauan’s Municipal Social Welfare and Development Office (MSWDO). Ask if it is taking requests and describe the expense. DSWD’s national program is separate. Tell the social worker about any previous aid to avoid duplicate claims.",
                  "Para sa tulong ng munisipyo, lumapit sa Municipal Social Welfare and Development Office (MSWDO) ng Tanauan. Itanong kung tumatanggap ng kahilingan at sabihin ang gastusin. Hiwalay ang pambansang programa ng DSWD. Ipaalam ang natanggap na tulong para maiwasan ang dobleng paghiling.",
                )}
              </p>
              <MunicipalAid t={t} />
              {openGuide(
                "help",
                t("MSWDO and DSWD assistance", "Tulong mula sa MSWDO at DSWD"),
              )}
              <details className="tips">
                <summary>
                  {t("Disputes and safety", "Alitan at kaligtasan")}
                </summary>
                <p>
                  {t(
                    "For an ordinary dispute between residents of the same barangay, ask the barangay captain whether the case qualifies for mediation. Exceptions apply. For abuse or threats, seek protection through the police or the barangay VAW desk. Do not seek mediation for abuse. Call 911 in immediate danger.",
                    "Kung may alitan ang dalawang taga-barangay, itanong sa punong barangay kung puwede itong idaan sa pamamagitan ng lupon. May mga eksepsiyon. Kung may pang-aabuso o pagbabanta, humingi ng proteksiyon sa pulisya o barangay VAW desk. Huwag idaan sa areglo ang pang-aabuso. Tumawag sa 911 kung may agarang panganib.",
                  )}
                </p>
                <References t={t}>
                  {referenceLink(
                    "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/11/53542",
                    "Local Government Code • §§408–412",
                  )}
                  {referenceLink(
                    "https://pcw.gov.ph/republic-act-9262-anti-violence-against-women-and-their-children-act-of-2004/",
                    "PCW • RA 9262",
                  )}
                  {referenceLink(
                    "https://pia.gov.ph/press-release/dilg-four-new-unified-911-command-centers-now-fully-operational/",
                    "DILG • Unified 911",
                  )}
                </References>
              </details>
              <details className="tips">
                <summary>
                  {t(
                    "Pet registration and vaccination",
                    "Pagpaparehistro at bakuna ng alaga",
                  )}
                </summary>
                <p>
                  {t(
                    "Ask the barangay or Municipal Agriculture Office for the schedule. Bring your pet’s previous vaccination record if available.",
                    "Sa barangay o Municipal Agriculture Office itanong ang iskedyul. Dalhin ang dating tala ng bakuna ng alaga kung mayroon.",
                  )}
                </p>
                <References t={t}>
                  {referenceLink(
                    "https://carloloreto.com.ph/wp-content/uploads/2025/03/ITEM-NO.-05-2.pdf#page=10",
                    t(
                      "Ordinance 2025-06 • §§7–8 (PDF)",
                      "Ordinansa 2025-06 • §§7–8 (PDF)",
                    ),
                  )}
                </References>
              </details>
              <p>
                {t(
                  "For routine health inquiries, start at the Municipal Health Office, E. Ramos and Real Streets, Canramos. A working health station in San Roque has not been confirmed.",
                  "Para sa karaniwang tanong sa kalusugan, lumapit sa Municipal Health Office sa kanto ng E. Ramos at Real, Canramos. Hindi pa tiyak kung may bukas na health station sa San Roque.",
                )}
              </p>
              {openGuide(
                "health",
                t(
                  "Clinic address and PhilHealth",
                  "Lokasyon ng klinika at PhilHealth",
                ),
              )}
              {pickup}
              {openGuide(
                "services",
                t("All 17 service guides", "Lahat ng 17 gabay sa serbisyo"),
              )}
            </Fragment>,
          ],
          [
            t("Officials", "Mga opisyal"),
            t("Find a barangay official", "Paghahanap ng opisyal ng barangay"),
            <Fragment>
              <Officers code="0803748046" t={t} />
            </Fragment>,
          ],
          [
            t("Projects", "Mga proyekto"),
            t(
              "Projects and livelihood programs",
              "Mga proyekto at programang pangkabuhayan",
            ),
            <Fragment>
              <p>
                {t(
                  "These records describe agreements, budgets and evaluations. Ask the barangay whether a program is running or accepting participants.",
                  "Mga kasunduan, badyet at pagsusuri ang laman ng mga talang ito. Itanong sa barangay kung may programa ngayon at kung tumatanggap ng kalahok.",
                )}
              </p>
              <h4>EVSU • C.R.E.A.T.E.</h4>
              <p>
                <b>
                  {t(
                    "Agreement signed July 25, 2025.",
                    "Nilagdaan noong Hulyo 25, 2025.",
                  )}
                </b>{" "}
                {t(
                  "Eastern Visayas State University’s Tanauan Campus agreed to inspect the site and present engineering students’ projects to the community. San Roque selects participants for training. Ask the barangay about future demonstrations or livelihood activities. No intake date is confirmed.",
                  "Ayon sa kasunduan, susuriin ng Tanauan Campus ng Eastern Visayas State University ang lugar at ipapakita sa komunidad ang mga proyekto ng mga mag-aaral sa inhinyeriya. Ang barangay ang pipili ng mga kalahok sa pagsasanay. Dito magtanong tungkol sa demonstrasyon o programang pangkabuhayan. Wala pang tiyak na petsa ng pagpapatala.",
                )}
              </p>
              <h4>{t("Rice retailing", "Pagtitinda ng bigas")}</h4>
              <p>
                {t(
                  "On September 30, 2024, DSWD listed a rice retail project by the San Roque Mabuhay Sustainable Livelihood Program Association. The entry covers the association and its project. It does not say whether individuals can apply.",
                  "Sa talaan ng DSWD noong Setyembre 30, 2024, nakalista ang proyekto sa pagtitinda ng bigas ng San Roque Mabuhay Sustainable Livelihood Program Association. Para sa samahan at proyekto ang tala. Walang nakasaad na pagpapatala ng indibidwal.",
                )}
              </p>
              <h4>
                {t(
                  "Multipurpose building • Phase 2",
                  "Gusaling multipurpose • Ikalawang yugto",
                )}
              </h4>
              <p>
                {t(
                  "The 2026 national budget sets aside ₱50 million. The budget entry alone does not confirm a contract award, construction progress or completion.",
                  "Naglaan ng ₱50 milyon ang pambansang badyet ng 2026. Hindi matitiyak sa badyet kung may kontrata na, gaano na kalayo ang trabaho o kung tapos na ang gusali.",
                )}
              </p>
              <h4>{t("Coastal embankment", "Dike sa baybayin")}</h4>
              <p>
                {t(
                  "A government evaluation report for July to December 2025 lists subsections 6.8 and 6.9 under contract 23I00008. This record confirms neither completion nor protection from flooding.",
                  "Nasa ulat ng pagsusuri noong Hulyo hanggang Disyembre 2025 ang mga bahaging 6.8 at 6.9 ng kontratang 23I00008. Hindi nito tinitiyak na tapos na ang dike o ligtas sa baha ang lugar.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  evsu,
                  t(
                    "EVSU partnership agreement (PDF)",
                    "Kasunduan ng EVSU at barangay (PDF)",
                  ),
                )}
                {referenceLink(
                  "https://fo8.dswd.gov.ph/wp-content/uploads/2024/10/DSWD-FO-VIII_2024_Regional-Registry-of-Accredited-Beneficiary-CSOs_as-of-30-September-2024.xlsx-2024-Accredited-CSOs-1.pdf#page=20",
                  t(
                    "DSWD VIII • Registry, 30 Sep 2024, p. 20 (PDF)",
                    "DSWD VIII • Talaan, 30 Set 2024, p. 20 (PDF)",
                  ),
                )}
                {referenceLink(
                  "https://www.dbm.gov.ph/wp-content/uploads/GAA/GAA2026/DBM-OFFICIAL-GAZETTE-FY-2026_VOLUME-1-C.pdf#page=833",
                  t(
                    "DBM • 2026 national budget, p. 833 (PDF)",
                    "DBM • Badyet ng 2026, p. 833 (PDF)",
                  ),
                )}
                {referenceLink(
                  "https://www.gppb.gov.ph/wp-content/uploads/2026/01/CPES-Report-40th-Release-Jul-Dec-2025.pdf#page=106",
                  t(
                    "GPPB • Evaluation report, 2025, p. 106 (PDF)",
                    "GPPB • Ulat ng pagsusuri, 2025, p. 106 (PDF)",
                  ),
                )}
              </References>
            </Fragment>,
          ],
          [
            t("Places", "Mga lugar"),
            t("School and public market", "Paaralan at palengke"),
            <Fragment>
              {school}
              <p>
                {t(
                  "Ask the school about enrollment. For transfers to a public school, the receiving school requests the permanent record directly.",
                  "Sa paaralan magtanong tungkol sa pagpapatala. Kung lilipat sa pampublikong paaralan, ang tatanggap na paaralan ang direktang hihingi ng permanenteng rekord.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://www.deped.gov.ph/wp-content/uploads/2019/01/DO_s2016_54.pdf#page=3",
                  "DepEd • Order 54, s. 2016, p. 3 (PDF)",
                )}
              </References>
              <p>
                {t(
                  "The May 2025 COMELEC list places San Roque Elementary School on Santiago Street. For a school record, give the school your name as enrolled, the last grade and school year attended, and the document you need. Use DepEd ID 121928 to distinguish it from schools with the same name.",
                  "Nasa Santiago Street ang San Roque Elementary School ayon sa COMELEC noong Mayo 2025. Para sa rekord, sabihin sa paaralan ang pangalan noong nakatala ka, huling baitang, taon ng pagpasok at dokumentong kailangan. Gamitin ang DepEd ID 121928 para matukoy ang paaralan kahit may kapangalan.",
                )}
              </p>
              {openGuide(
                "local/records",
                t(
                  "Where to ask for school records",
                  "Saan hihingi ng rekord ng paaralan",
                ),
              )}
              <h4>Tanauan Public Market</h4>
              <p>
                {t(
                  "Use Tanauan Public Market, Barangay San Roque, Tanauan, Leyte when asking for directions. The Bureau of Animal Industry lists this address for a stall. Market hours and the exact entrance remain unconfirmed.",
                  "Kung magtatanong ng daan, sabihin ang Tanauan Public Market, Barangay San Roque, Tanauan, Leyte. Ito ang address ng isang puwesto ayon sa Bureau of Animal Industry. Hindi pa tiyak ang oras ng pagbubukas at eksaktong pasukan ng palengke.",
                )}
              </p>
              <p>
                {t(
                  "For stalls, ask Town Hall at 888 Real Street, Buntay which desk handles rentals. Check availability and fees there, and permits with BPLO. This is the municipal address, not the barangay hall.",
                  "Para sa puwesto, itanong sa munisipyo sa 888 Real Street, Buntay kung aling opisina ang namamahala sa paupahan. Doon alamin ang bakante at singil. Sa BPLO magtanong tungkol sa permit. Iba ang lokasyon ng barangay hall.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://carloloreto.com.ph/wp-content/uploads/2026/01/ITEM-NO.-09.pdf#page=70",
                  t(
                    "Town Hall • Agreement, p. 70 (PDF)",
                    "Munisipyo • Kasunduan, p. 70 (PDF)",
                  ),
                )}
                <span className="fine">
                  {t(
                    "Bureau of Animal Industry • Feed Retailer list, p. 36 (archived)",
                    "Bureau of Animal Industry • Talaan ng Feed Retailer, p. 36 (arkibo)",
                  )}
                </span>
              </References>
            </Fragment>,
          ],
          [
            t("History", "Kasaysayan"),
            t("Local history", "Kasaysayan ng San Roque"),
            <Fragment>
              <h4>
                {t(
                  "Yolanda recovery and memorial",
                  "Pagbangon mula sa Yolanda at bantayog",
                )}
              </h4>
              <p>
                {t(
                  "In 2015 DSWD reported that some families from coastal San Roque had moved to Pago after Typhoon Yolanda. This is a historical account. It gives no current relocation instructions.",
                  "Iniulat ng DSWD noong 2015 na may mga pamilyang mula sa baybayin ng San Roque na lumipat sa Pago matapos ang Bagyong Yolanda. Lumang tala ito. Wala itong tagubilin para sa relokasyon ngayon.",
                )}
              </p>
              <p>
                {t(
                  "In November 2017 the Philippine News Agency reported the unveiling of an image of St. Medard of Noyon at a junction in San Roque to commemorate Yolanda. Its present condition and exact location are unverified.",
                  "Noong Nobyembre 2017, iniulat ng Philippine News Agency ang pagpapasinaya ng imahen ni San Medardo ng Noyon sa isang sangandaan sa San Roque bilang paggunita sa Yolanda. Hindi pa tiyak ang kalagayan at eksaktong lokasyon nito ngayon.",
                )}
              </p>
              <h4>
                {t("A school’s earlier name", "Dating pangalan ng paaralan")}
              </h4>
              <p>
                {t(
                  "In 1992, Republic Act 7466 renamed San Roque Barangay High School to Tanauan High School. The law records the name change only. Check the school directory for present-day records.",
                  "Noong 1992, ginawang Tanauan High School ang pangalan ng San Roque Barangay High School sa ilalim ng Batas Republika 7466. Pagpapalit ng pangalan lang ang nakatala sa batas. Tingnan sa direktoryo ng mga paaralan ang kasalukuyang tala.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://fo8.dswd.gov.ph/2015/11/how-yolanda-survivors-in-tanauan-got-ahead-of-building-back-better/",
                  t(
                    "DSWD VIII • Recovery in Tanauan, 2015",
                    "DSWD VIII • Pagbangon ng Tanauan, 2015",
                  ),
                )}
                <span className="fine">
                  {t(
                    "PNA • Yolanda memorial, 9 Nov 2017, #1015371",
                    "PNA • Paggunita sa Yolanda, 9 Nob 2017, #1015371",
                  )}
                </span>
                {referenceLink(
                  "https://lawphil.net/statutes/repacts/ra1992/ra_7466_1992.html",
                  "RA 7466 • 1992",
                )}
              </References>
              {openGuide(
                "local/school/303437",
                "Tanauan National High School • DepEd 303437",
              )}
              {venues}
            </Fragment>,
          ],
          [
            t("Sources", "Sanggunian"),
            t(
              "Population and safety resources",
              "Populasyon at mga sanggunian sa kaligtasan",
            ),
            <Fragment>
              <p>
                {t(
                  "PSA uses 0803748046 for San Roque. Its July 1, 2024 census counts residents across the entire barangay.",
                  "0803748046 ang kodigo ng San Roque sa PSA. Ang bilang noong Hulyo 1, 2024 ay para sa mga residente ng buong barangay.",
                )}
              </p>
              <References t={t}>
                {referenceLink(
                  "https://psa.gov.ph/classification/psgc/barangays/0803748000",
                  t(
                    "PSA • Barangays of Tanauan, Leyte",
                    "PSA • Mga barangay ng Tanauan, Leyte",
                  ),
                )}
                {referenceLink(
                  "https://rsso08.psa.gov.ph/system/files/attachment-dir/2024POPCEN_Tanauan.pdf#page=2",
                  t(
                    "PSA • 2024 POPCEN, Tanauan, p. 2 (PDF)",
                    "PSA • Senso ng Tanauan, 2024, p. 2 (PDF)",
                  ),
                )}
              </References>
              <p>
                {t(
                  "Use HazardHunterPH to review hazards at a specific location before a storm. For evacuation, follow current local instructions. The school and market listings do not designate shelters.",
                  "Sa HazardHunterPH, tingnan ang mga panganib sa inyong lugar bago bumagyo. Sa paglikas, sundin ang pinakabagong abiso ng mga lokal na awtoridad. Walang nakasaad sa tala ng paaralan at palengke na mga sentro ito ng paglikas.",
                )}
              </p>
              {externalLink(
                "https://hazardhunter.georisk.gov.ph/index.php/map",
                "HazardHunterPH",
              )}
              {openGuide(
                "emergency",
                t(
                  "Emergency help and hazard maps",
                  "Tulong sa emerhensiya at mga mapa ng panganib",
                ),
              )}
              <p className="fine">
                {t(
                  "Sources reviewed 15 Dec 2026 (PHT)",
                  "Sinuri ang mga sanggunian noong 15 Dis 2026 (PHT)",
                )}
              </p>
            </Fragment>,
          ],
        ]}
      />
      {edit}
    </article>
  );
}

export function Jobseeker({ t: translate }) {
  return (
    <Fragment>
      {" "}
      <ol>
        <li>
          {translate(
            "If you’re a Filipino actively looking for your first job and have lived in your barangay for at least six months, ask your barangay hall for free first-time jobseeker certification and the oath form. Ask what proof of residence to bring.",
            "Kung Pilipino ka, aktibong naghahanap ng unang trabaho at nakatira na sa inyong barangay nang hindi bababa sa anim na buwan, humingi sa barangay hall ng libreng first-time jobseeker certification at pormularyo ng panunumpa. Itanong kung anong patunay ng paninirahan ang dadalhin.",
          )}
        </li>
        <li>
          {translate(
            "Present it to the issuing office before paying. The national waiver covers one copy of each required document, including barangay, police and NBI clearances and a birth certificate. Use it within one year of certification.",
            "Ipakita ito sa tanggapang maglalabas ng dokumento bago magbayad. Ayon sa pambansang patakaran, libre ang tig-isang kopya ng bawat sakop na dokumento gaya ng barangay, police at NBI clearance at birth certificate. Gamitin ito sa loob ng isang taon mula sa pag-isyu ng sertipikasyon.",
          )}
        </li>
        <li>
          {translate(
            "A public hospital’s medical certificate is covered. The waiver excludes lab tests and other medical procedures. For help getting documents, ask the Public Employment Service Office (PESO).",
            "Sakop ang medical certificate mula sa pampublikong ospital. Hindi sakop ang mga pagsusuri sa laboratoryo at iba pang medikal na pamamaraan. Para sa tulong sa pagkuha ng dokumento, lumapit sa Public Employment Service Office (PESO).",
          )}
        </li>
      </ol>
      <p>
        {translate(
          "This is a one-time benefit. JobStart beneficiaries and those with the same exemption under another law are excluded.",
          "Isang beses lang ang benepisyo. Hindi sakop ang mga benepisyaryo ng JobStart at ang may katulad na benepisyo sa ibang batas.",
        )}
      </p>
      <References t={translate}>
        {referenceLink(
          "https://lawphil.net/statutes/repacts/ra2019/ra_11261_2019.html",
          "RA 11261 • First Time Jobseekers Assistance Act, 2019",
        )}
        {referenceLink(
          "https://dole.gov.ph/dole-issues-rules-on-free-documentary-requirements-for-first-time-jobseekers/",
          translate(
            "DOLE • Eligibility and validity, 12 July 2019",
            "DOLE • Kuwalipikasyon at bisa, 12 Hulyo 2019",
          ),
        )}
        {referenceLink(
          "https://ble.dole.gov.ph/ftjaa/",
          translate(
            "DOLE • Certification and oath forms",
            "DOLE • Mga form para sa sertipikasyon at panunumpa",
          ),
        )}
        {referenceLink(
          "https://issuances-library.senate.gov.ph/sites/default/files/2021-08/RA%2011261%20IRR.pdf",
          translate(
            "RA 11261 • Implementing rules (PDF)",
            "RA 11261 • Mga tuntunin (PDF)",
          ),
        )}
      </References>{" "}
    </Fragment>
  );
}

export function MunicipalAid({ t: translate }) {
  return (
    <Fragment>
      {" "}
      <h4>
        {translate(
          "What the October 14, 2024 ordinance lists",
          "Mga nakasaad sa ordinansa ng Oktubre 14, 2024",
        )}
      </h4>
      <p>
        {translate(
          "Municipal assistance generally covers indigent Tanauan residents. The ordinance makes an exception for residents seeking dialysis or cancer assistance. MSWDO assesses each case. Confirm today’s rules and availability before traveling.",
          "Karaniwang para sa maralitang residente ng Tanauan ang tulong. May eksepsiyon para sa mga residenteng nangangailangan ng tulong sa dialysis o kanser. Sinusuri ng MSWDO ang bawat kaso. Tiyakin muna ang mga patakaran at kung may makukuhang tulong ngayon.",
        )}
      </p>
      <ul>
        <li>
          {translate(
            "Ask whether to bring a request letter or a social worker’s assessment. If you lack a personal ID, the ordinance allows a free certification from your barangay of residence for this purpose. Ask the barangay captain or an authorized representative.",
            "Itanong kung liham ng kahilingan o pagsusuri ng social worker ang dadalhin. Kung walang ID, pinapayagan ng ordinansa ang libreng sertipikasyon mula sa barangay na tinitirhan para sa layuning ito. Lumapit sa punong barangay o sa kinatawan niya.",
          )}
        </li>
        <li>
          {translate(
            "For medical or dental aid, prepare the latest prescription. For dialysis, the list includes a dialysis prescription and a letter requesting transport to the center.",
            "Para sa tulong medikal o dental, ihanda ang pinakabagong reseta. Para sa dialysis, nakalista ang reseta para sa dialysis at liham na humihiling ng sasakyan papunta sa sentro.",
          )}
        </li>
        <li>
          {translate(
            "For burial aid, the list includes the death certificate, funeral contract, certificate of indigency and the full name of the funeral parlor or operator for the check.",
            "Para sa tulong sa pagpapalibing, nakalista ang death certificate, kontrata sa punerarya, certificate of indigency at buong pangalan ng punerarya o may-ari para sa tseke.",
          )}
        </li>
      </ul>
      <p>
        {translate(
          "The ordinance rules out reimbursement and sets a three-month interval for repeat medical, dental, dialysis or food aid. Ask MSWDO before paying. Aid is not guaranteed.",
          "Walang pagsasauli ng nagastos sa ilalim ng ordinansa. Tatlong buwan ang pagitan ng pagkuha ng tulong medikal, dental, dialysis o pagkain. Magtanong muna sa MSWDO bago magbayad. Walang garantiyang maaaprubahan ang kahilingan.",
        )}
      </p>
      <References t={translate}>
        {referenceLink(
          "https://carloloreto.com.ph/wp-content/uploads/2024/12/ITEM-NO.-02.pdf#page=6",
          translate(
            "Tanauan • Ordinance 2024-19, pp. 5–7 (PDF)",
            "Tanauan • Ordinansa 2024-19, pp. 5–7 (PDF)",
          ),
        )}
      </References>{" "}
    </Fragment>
  );
}

export function BusinessPermit({ t: translate }) {
  return (
    <Fragment>
      <h4>{translate("Local business permit", "Permit sa negosyo")}</h4>
      <p>
        {translate(
          "Start at Tanauan’s Business Permits and Licensing Office (BPLO). Give your business type and say if this is a new permit or a renewal. Ordinance 2025-24 integrates collection for barangay clearance with the municipal process. Ask BPLO or the Treasurer where to pay before making a separate trip.",
          "Sa Business Permits and Licensing Office (BPLO) ng Tanauan magsimula. Sabihin ang uri ng negosyo at kung bago o renewal ang permit. Ayon sa Ordinansa 2025-24, kasama sa proseso ng munisipyo ang singil sa barangay clearance. Itanong muna sa BPLO o ingat-yaman kung saan magbabayad bago pumunta sa barangay.",
        )}
      </p>
      <References t={translate}>
        {referenceLink(
          "https://carloloreto.com.ph/wp-content/uploads/2026/01/MINUTESN-JAN.-13-2025.pdf#page=24",
          translate(
            "Leyte • Provincial review, p. 24 (PDF)",
            "Leyte • Pagsusuri ng lalawigan, p. 24 (PDF)",
          ),
        )}
      </References>
    </Fragment>
  );
}
