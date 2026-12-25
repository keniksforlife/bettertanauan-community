import { useState, useEffect } from "preact/hooks";
import { Fragment } from "preact";
import { localTitle } from "./local";
export const church = "Buntay";

export const notice = {
  post: "https://www.facebook.com/AOLPTanauanLeyte/posts/pfbid02K4Su6eUFDZTXCamAYpjp1wtWNPKSAyW1bHLMt2CL49nqeYC9DXkYrvSqnnac5Rbvl",
  poster:
    "https://www.facebook.com/photo/?fbid=1507471831595626&set=pcb.1507476984928444",
  series: [
    {
      name: "Simbang Gabi",
      start: 15,
      end: 23,
      times: [
        ["16:00", ["Magay"]],
        ["17:00", ["Atipolo", "Sacme", "Sta. Cruz"]],
        ["18:00", [church, "Catmon", "Naliwatan", "Sto. Niño"]],
        ["19:00", ["Bislig", "Calogcog"]],
      ],
    },
    {
      name: "Misa de Gallo",
      start: 16,
      end: 24,
      times: [
        ["04:00", [church]],
        ["04:30", ["Cabuynan", "San Roque"]],
      ],
    },
  ],
};

export const vincent = {
  location: "Canramos",
  post: "https://www.facebook.com/SVFdeTanauan/posts/pfbid0342x1Qu9TZF26Td6eboroaTkCng4TiuQ1XjHFVtxpaBdwq53ExpDtvknuRP1bBdihl",
  poster:
    "https://www.facebook.com/photo?fbid=1534536985488333&set=pcb.1534543938820971",
  start: 16,
  end: 24,
  dawn: [
    ["03:00", "Novena & Gozos", "Nobena at Gozos"],
    ["04:00", "Misa de Gallo", "Misa de Gallo"],
  ],
  christmas: [
    [
      24,
      "20:00",
      "Parish Christmas Concert",
      "Konsiyerto ng parokya para sa Pasko",
    ],
    [24, "21:00", "Christmas Eve Mass", "Misa sa Bisperas ng Pasko"],
    [25, "10:00", "Christmas Day Mass", "Misa sa Araw ng Pasko"],
  ],
};

export function clock(time) {
  let t = Number(time.slice(0, 2));
  return (
    <time dateTime={time}>
      {t % 12 || 12}
      {time.slice(2)} {t < 12 ? "a.m." : "p.m."}
    </time>
  );
}

function BulletinVincentSchedule({ t: translate, day = 0 }) {
  let month = translate("December", "Disyembre"),
    showDawn = vincent.christmas.filter(([e]) => !day || day === e),
    christmas = !day || (day >= vincent.start && day <= vincent.end);
  return !christmas && !showDawn.length ? null : (
    <div className="vincent15">
      <strong className="by13">
        {"St. Vincent Ferrer Parish · "}
        {vincent.location}
        {" ·"} {translate("Philippine time", "Oras sa Pilipinas")}
        {" (PHT)"}
      </strong>
      {christmas && (
        <section className="series13 dawn13">
          <h4>
            Misa de Gallo
            <span>
              {month} {day || vincent.start}
              {day ? "" : "–" + vincent.end}, 2026
            </span>
          </h4>
          <dl>
            {vincent.dawn.map(([t, n, r]) => (
              <div key={t}>
                <dt>{clock(t)}</dt>
                <dd>{translate(n, r)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {!!showDawn.length && (
        <section className="series13 eve13">
          <h4>
            {translate(
              "Christmas concert and Masses",
              "Konsiyerto at mga Misa sa Pasko",
            )}
            <span>
              {month} {day || "24–25"}, 2026
            </span>
          </h4>
          <dl>
            {showDawn.map(([t, n, r, i]) => (
              <div key={n}>
                <dt>
                  {translate("Dec", "Dis")} {t}
                  {" · "}
                  {clock(n)}
                </dt>
                <dd>{translate(r, i)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <p>
        {translate(
          "These events are at the parish church in Canramos. The notice gives no chapel times or evening Simbang Gabi schedule.",
          "Sa simbahan ng parokya sa Canramos ang mga pagdiriwang na ito. Walang nakasaad na oras para sa mga kapilya o Simbang Gabi sa gabi.",
        )}
      </p>
      <div className="refs13">
        <strong>St. Vincent Ferrer Parish · 2026</strong>
        <small>
          {translate(
            "Checked December 15, 2026 (PHT). Post date unconfirmed.",
            "Sinuri noong Disyembre 15, 2026 (PHT). Hindi pa tiyak ang petsa ng post.",
          )}
        </small>
        <div>
          <a href={vincent.post} target="_blank" rel="noreferrer">
            {translate("Parish announcement", "Anunsiyo ng parokya")}
          </a>
          <a href={vincent.poster} target="_blank" rel="noreferrer">
            {translate("Schedule poster", "Paskil ng iskedyul")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const mainChurch = "Salvador";

export const binongtoan = "Binongto-an";

export const guingawan = "Guingawan";

export const salvadorNotice =
  "https://www.facebook.com/DivineLordSaviorParishYouthMinistry/posts/pfbid023VVr4zKdTXCVPzcK7QwKEkken8QwhfsJPk7bWSYqGtfXma5s8tqeQScEwUtVhVCxl";

export const mary = "Solemnity of Mary, Mother of God";

export const maria = "Dakilang Kapistahan ni Maria, Ina ng Diyos";

export const salvador = [
  [
    16,
    24,
    "Misa de Gallo",
    "Misa de Gallo",
    [
      ["03:30", mainChurch],
      ["04:00", mainChurch],
    ],
  ],
  [
    15,
    23,
    "Simbang Gabi · Barangay chapels",
    "Simbang Gabi · Mga kapilya",
    [
      ["17:00", "Cahumayhumayan"],
      ["18:00", "Kiling"],
      ["19:30", "Talolora"],
      ["20:30", binongtoan],
      ["21:30", guingawan],
    ],
  ],
  [
    24,
    24,
    "Christmas Eve Mass",
    "Misa sa Bisperas ng Pasko",
    [
      ["18:00", "Kiling"],
      ["19:00", binongtoan],
      ["20:00", guingawan],
      ["21:30", mainChurch],
    ],
  ],
  [
    25,
    25,
    "Christmas Day Mass",
    "Misa sa Araw ng Pasko",
    [["09:00", mainChurch]],
  ],
  [
    31,
    31,
    mary,
    maria,
    [
      ["18:00", "Calsadahay"],
      ["19:00", binongtoan],
      ["20:00", "Kiling"],
      ["21:30", mainChurch],
    ],
  ],
  [32, 32, mary, maria, [["09:00", mainChurch]]],
];

export const eventDate = (e, t, n = t) =>
  t === 32
    ? e("January 1, 2027", "Enero 1, 2027")
    : e("December ", "Disyembre ") + t + (n > t ? "–" + n : "") + ", 2026";

export function entries(day, place) {
  return salvador.flatMap(([n, r, i, a, o]) => {
    if (day && (day < n || day > r)) return [];
    let s = o.filter(([, e]) => !place || e === place);
    return s.length
      ? [
          {
            start: n,
            end: r,
            en: i,
            fil: a,
            rows: s,
          },
        ]
      : [];
  });
}

function BulletinSalvadorSchedule({ t: translate, where = "", day = 0 }) {
  let matches = entries(day, where);
  return matches.length ? (
    <div className="sched13 salvador16">
      <strong className="by13">
        Divine Lord and Savior Parish ·{" "}
        {translate("Philippine time", "Oras sa Pilipinas")}
        {" (PHT)"}
      </strong>
      {matches.map(({ start: t, end: r, en: i, fil: a, rows: o }) => (
        <section
          className={"series13 " + (o[0][0] < "12:00" ? "dawn13" : "eve13")}
          key={t}
        >
          <h4>
            {translate(i, a)}{" "}
            <span>{eventDate(translate, day || t, day || r)}</span>
          </h4>
          <dl>
            {o.map(([n, r]) => (
              <div key={n}>
                <dt>{clock(n)}</dt>
                <dd>
                  {t === 16
                    ? (n === "03:30"
                        ? translate("Novena & Gozos", "Nobena at Gozos")
                        : "Misa de Gallo") + " · "
                    : ""}
                  {r === mainChurch
                    ? translate(
                        "Main church, Salvador",
                        "Simbahan ng parokya, Salvador",
                      )
                    : r}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      {matches.some((e) =>
        e.rows.some(([, e]) => e === guingawan || e === binongtoan),
      ) && (
        <p className="fine">
          {translate(
            "The poster spells Binongto-an as Binongtoan and Guingawan as Guingauan.",
            "Binongtoan at Guingauan ang baybay ng Binongto-an at Guingawan sa paskil.",
          )}
        </p>
      )}
      <div className="refs13">
        <a href={salvadorNotice} target="_blank" rel="noreferrer">
          {translate(
            "Parish notice · Dec 13, 2026",
            "Anunsiyo ng parokya · Dis 13, 2026",
          )}{" "}
          ↗
        </a>
        <small>
          {translate(
            "Checked Dec 15, 2026 (PHT)",
            "Sinuri noong Dis 15, 2026 (PHT)",
          )}
        </small>
      </div>
    </div>
  ) : null;
}

export const places = [
  ...new Set(salvador.flatMap((e) => e[4].map(([, e]) => e))),
  vincent.location,
  ...new Set(notice.series.flatMap((e) => e.times.flatMap(([, e]) => e))),
].sort((e, t) => e.localeCompare(t, "fil"));

export const days = Array.from(
  new Set([
    ...salvador.flatMap(([e, t]) => [e, t]),
    ...vincent.christmas.map(([e]) => e),
    ...notice.series.flatMap((e) =>
      Array.from(
        {
          length: e.end - e.start + 1,
        },
        (t, n) => n + e.start,
      ),
    ),
  ]),
).sort((e, t) => e - t);

function BulletinSchedule({ t: translate, show: show, mode: mode }) {
  let guideMode = mode === "guide",
    villageMode = mode === "village",
    [day, setDay] = useState(0),
    [where, setWhere] = useState(villageMode ? "San Roque" : ""),
    month = translate("December", "Disyembre"),
    placeLabel = (t) =>
      t === church
        ? translate("Main Church (Buntay)", "Pangunahing simbahan (Buntay)")
        : t,
    hasSalvador = guideMode && entries(day, where).length > 0,
    hasVincent =
      guideMode &&
      (!where || where === vincent.location) &&
      (!day ||
        (day >= vincent.start && day <= vincent.end) ||
        vincent.christmas.some(([e]) => day === e)),
    series = notice.series
      .filter((e) => !day || (day >= e.start && day <= e.end))
      .map((e) => ({
        ...e,
        times: e.times
          .map(([e, t]) => [e, t.filter((e) => !where || e === where)])
          .filter(([, e]) => e.length),
      }))
      .filter((e) => e.times.length)
      .sort((e, t) =>
        day ? e.times[0][0].localeCompare(t.times[0][0]) : e.start - t.start,
      ),
    jump = (e, n) => (
      <button className="action12" data-local-link={e} onClick={() => show(e)}>
        {n}
        {" ›"}
      </button>
    );
  return (
    <div className="sched13">
      {guideMode && (
        <Fragment>
          <p>
            {translate(
              "Find a Mass or event from December 15, 2026 to January 1, 2027.",
              "Pumili ng petsa o lugar mula Disyembre 15, 2026 hanggang Enero 1, 2027.",
            )}
          </p>
          <div className="filter13">
            <label>
              {translate("Date", "Petsa")}
              <select
                value={day}
                onChange={(e) => setDay(Number(e.currentTarget.value))}
              >
                <option value={0}>
                  {translate("All dates", "Lahat ng petsa")}
                </option>
                {days.map((t) => (
                  <option value={t} key={t}>
                    {eventDate(translate, t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {translate("Place", "Lugar")}
              <select
                value={where}
                onChange={(e) => setWhere(e.currentTarget.value)}
              >
                <option value="">
                  {translate("All places", "Lahat ng lugar")}
                </option>
                {places.map((e) => (
                  <option value={e} key={e}>
                    {placeLabel(e)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            className="action12"
            disabled={!day && !where}
            onClick={() => {
              (setDay(0), setWhere(""));
            }}
          >
            {translate("Reset filters", "Ibalik lahat")}
          </button>
        </Fragment>
      )}
      <div aria-live="polite" aria-atomic="true">
        {hasVincent && <BulletinVincentSchedule t={translate} day={day} />}
        {!series.length && !hasVincent && !hasSalvador && (
          <p className="notice12">
            {translate(
              "No Mass or event listed for this date and place. Try another date or clear the filters.",
              "Walang nakalistang Misa o pagdiriwang sa petsa at lugar na ito. Pumili ng ibang petsa o ibalik lahat.",
            )}
          </p>
        )}
        {!!series.length && (
          <div className="assumption15">
            <strong className="by13">
              Assumption of Our Lady Parish ·{" "}
              {translate("Philippine time", "Oras sa Pilipinas")}
              {" (PHT)"}
            </strong>
            {series.map((e) => (
              <section
                className={
                  "series13 " + (e.times[0][0] < "12:00" ? "dawn13" : "eve13")
                }
                key={e.name}
              >
                <h4>
                  {e.name}{" "}
                  <span>
                    {month} {day || e.start}
                    {day ? "" : "–" + e.end}, 2026
                  </span>
                </h4>
                <dl>
                  {e.times.map(([e, t]) => (
                    <div key={e}>
                      <dt>{clock(e)}</dt>
                      <dd>{t.map(placeLabel).join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p>
              {villageMode
                ? translate(
                    "The poster names San Roque without specifying a chapel. Confirm the meeting point with the parish before leaving.",
                    "San Roque lang ang nakasaad sa paskil. Tiyakin sa parokya ang eksaktong lugar bago umalis.",
                  )
                : translate(
                    "Outside the main church in Buntay, the poster lists places only. Ask the parish where to meet.",
                    "Bukod sa pangunahing simbahan sa Buntay, lugar lang ang nakalista sa paskil. Itanong sa parokya kung saan mismo ang Misa.",
                  )}
            </p>
            <div className="refs13">
              <strong>
                {translate("Source", "Sanggunian")}
                {" · Pasko 2026"}
              </strong>
              <small>
                {translate(
                  "Checked December 15, 2026 (PHT). Post date unconfirmed.",
                  "Sinuri noong Disyembre 15, 2026 (PHT). Hindi pa tiyak ang petsa ng post.",
                )}
              </small>
              <div>
                <a href={notice.post} target="_blank" rel="noreferrer">
                  {translate("Parish announcement", "Anunsiyo ng parokya")}
                </a>
                <a href={notice.poster} target="_blank" rel="noreferrer">
                  {translate("Schedule poster", "Paskil ng iskedyul")}
                </a>
              </div>
            </div>
          </div>
        )}
        {hasSalvador && (
          <BulletinSalvadorSchedule t={translate} day={day} where={where} />
        )}
      </div>
      {guideMode ? (
        <Fragment>
          {jump(
            "local/assumption/mass",
            translate(
              "Assumption parish in Buntay",
              "Parokya ng Asuncion sa Buntay",
            ),
          )}
          {jump(
            "0803748046/overview",
            translate("San Roque profile", "Tala ng San Roque"),
          )}
          {jump(
            "local/vincent",
            "Canramos · " + localTitle("local/vincent", translate),
          )}
          {jump(
            "0803748041/overview",
            translate("Canramos profile", "Tala ng Canramos"),
          )}
          {jump(
            "local/salvador",
            "Salvador · " + localTitle("local/salvador", translate),
          )}
        </Fragment>
      ) : (
        jump(
          "local/simbang-gabi",
          translate(
            "Find a Mass by date or place",
            "Maghanap ng Misa ayon sa petsa o lugar",
          ),
        )
      )}
    </div>
  );
}

export function nextEvent(now, t) {
  let start = Date.parse("2026-12-01T00:00:00+08:00");
  if (!(now < start))
    for (let i of days) {
      let a = start + (i - 1) * 864e5;
      if (a + 864e5 <= now) continue;
      let o = [];
      function r(t, n, r) {
        let [i, s] = t.split(":").map(Number),
          c = a + (60 * i + s) * 6e4;
        c > now &&
          o.push({
            at: c,
            time: t,
            name: n,
            places: r,
          });
      }
      for (let e of notice.series)
        if (i >= e.start && i <= e.end)
          for (let [t, n] of e.times) r(t, e.name, n);
      if (i >= vincent.start && i <= vincent.end)
        for (let [e, n, i] of vincent.dawn) r(e, t(n, i), [vincent.location]);
      for (let [e, n, a, o] of vincent.christmas)
        e === i && r(n, t(a, o), [vincent.location]);
      for (let { start: e, en: n, fil: a, rows: o } of entries(i, ""))
        for (let [i, s] of o)
          r(
            i,
            e === 16 && i === o[0][0]
              ? t("Novena & Gozos", "Nobena at Gozos")
              : t(n, a).split(" · ")[0],
            [s],
          );
      let s = o.sort((e, t) => e.at - t.at)[0];
      if (s)
        return {
          ...s,
          also: o.filter((e) => e.at === s.at && e.name !== s.name),
          places: o
            .filter((e) => e.at === s.at && e.name === s.name)
            .flatMap((e) => e.places),
        };
    }
}

export function useNow() {
  let [now, setNow] = useState(Date.now);
  useEffect(() => {
    let e,
      t = () => {
        clearTimeout(e);
        let n = Date.now();
        (setNow(n), (e = window.setTimeout(t, 6e4 - (n % 6e4))));
      };
    return (
      t(),
      document.addEventListener("visibilitychange", t),
      window.addEventListener("pageshow", t),
      () => {
        (clearTimeout(e),
          document.removeEventListener("visibilitychange", t),
          window.removeEventListener("pageshow", t));
      }
    );
  }, []);
  return now;
}

export function VincentSchedule(props) {
  return (
    <Season {...props} section="VincentSchedule">
      <BulletinVincentSchedule {...props} />
    </Season>
  );
}

export function SalvadorSchedule(props) {
  return (
    <Season {...props} section="SalvadorSchedule">
      <BulletinSalvadorSchedule {...props} />
    </Season>
  );
}

export function Schedule(props) {
  return (
    <Season {...props} section="Schedule">
      <BulletinSchedule {...props} />
    </Season>
  );
}

function Season({ t, mode, section, children, where }) {
  const now = useNow();
  if (now < Date.parse("2026-12-25T00:00:00+08:00")) return children;
  const rows = [];
  function add(day, time, en, fil, place, url) {
    const at =
      Date.parse("2026-12-01T" + time + ":00+08:00") + (day - 1) * 86400000;
    if (at > now && (!where || place === where))
      rows.push({ at, day, time, name: t(en, fil), place, url });
  }
  if (mode === "guide" || section === "VincentSchedule")
    for (const [day, time, en, fil] of vincent.christmas)
      add(day, time, en, fil, vincent.location, vincent.post);
  if (mode === "guide" || section === "SalvadorSchedule")
    for (const [day, end, en, fil, times] of salvador)
      if (day === end)
        for (const [time, place] of times)
          add(day, time, en, fil, place, salvadorNotice);
  return (
    <>
      {rows
        .sort((a, b) => a.at - b.at)
        .map(({ day, time, name, place, url }) => (
          <p className="upcoming" key={time + place + day}>
            <b>
              {eventDate(t, day)} · {clock(time)} PHT
            </b>
            <br />
            {name} · {place}{" "}
            <a className="source3" href={url} target="_blank" rel="noreferrer">
              {t("Parish notice", "Paskil ng parokya")} ↗
            </a>
          </p>
        ))}
      <details className="tips archive">
        <summary>
          {t(
            "Archive · Simbang Gabi and holiday notices, 2026–27",
            "Arkibo · Simbang Gabi at mga anunsiyo, 2026–27",
          )}
        </summary>
        <p>
          {t(
            "These dates do not give regular Mass times.",
            "Hindi ito ang regular na oras ng Misa.",
          )}
        </p>
        {children}
      </details>
    </>
  );
}
