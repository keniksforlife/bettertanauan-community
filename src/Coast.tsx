// Original decorative illustration of a coastal landscape. No geographic claims.
function Palm({
  x,
  y,
  size,
  tilt,
}: {
  x: number;
  y: number;
  size: number;
  tilt: number;
}) {
  return (
    <g
      transform={
        "translate(" +
        x +
        " " +
        y +
        ") scale(" +
        size +
        ") rotate(" +
        tilt +
        ")"
      }
    >
      <path fill="#805334" d="M-7 2Q15-83 0-154L5-154Q23-79 7 3Z" />
      <g transform="translate(1 -149)">
        {[
          [-93, 0.84],
          [-56, 0.96],
          [-13, 0.86],
          [30, 1.03],
          [79, 1],
          [123, 0.76],
          [167, 0.67],
        ].map(([rot, s], i) => (
          <path
            key={i}
            transform={"rotate(" + rot + ") scale(" + s + ")"}
            fill={["#196555", "#278264", "#57a453", "#196555"][i % 4]}
            d="M0 0C25-36 62-29 73 7L56-5L57 0L43-10L46-4L34-10L35-6Q16-10 0 3Z"
          />
        ))}
      </g>
    </g>
  );
}
export function Coast() {
  return (
    <svg
      aria-hidden="true"
      className="coast"
      viewBox="0 0 720 300"
      preserveAspectRatio="xMaxYMax meet"
    >
      <defs>
        <linearGradient id="lagoon" x2="0" y2="1">
          <stop stop-color="#62c6d3" />
          <stop offset="1" stop-color="#b0e7df" />
        </linearGradient>
        <linearGradient id="mist">
          <stop stop-color="#ebf6ff" />
          <stop offset=".42" stop-color="#ebf6ff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <circle cx="429" cy="116" r="63" fill="#ffdb75" />
      <g fill="#fff">
        <path d="M175 105q7-13 33-11c8-27 47-28 60-7q29-7 39 9q25 0 36 9Z" />
        <path d="M501 62q7-11 29-10q13-26 39-4q20-2 31 14Z" />
        <path d="M346 94q15-3 26-2q11-13 26 0q22-1 27 2Z" />
      </g>
      <path
        fill="#98ced8"
        d="M0 193Q161 176 260 123Q268 117 303 135L342 125Q351 121 399 152L454 172L574 187H0Z"
      />
      <path
        fill="#66b2b8"
        d="M0 180L144 133L203 160L266 146Q282 142 307 151L339 158L375 151L432 179L522 189H0Z"
      />
      <path
        fill="#419c95"
        d="M720 102L617 119L571 139L553 134Q496 170 423 177L346 188H720Z"
      />
      <path
        fill="#3c9783"
        d="M0 147Q160 130 246 165L263 162L329 181L402 188H0Z"
      />
      <path fill="url(#lagoon)" d="M0 184H720V300H0Z" />
      <path
        fill="#ffefbe"
        d="M720 172Q526 167 464 188Q592 190 611 210Q638 228 402 250T185 300H720Z"
      />
      <path
        fill="#88be65"
        d="M720 148Q530 169 475 185Q722 187 633 226L720 220Z"
      />
      <g fill="none" stroke="#f3fffc" stroke-width="3" stroke-linecap="round">
        <path d="M142 199h89m34 0h35m101 0h62m-51-7h24m-22 17h49m-90 16h40m-102 13h66m-136 13h69m169-31h26m18-15h33" />
        <path d="M530 194C805 246 201 229 224 300" />
      </g>
      <g transform="translate(357 185)" fill="#18496a">
        <path d="M-21 24Q5 30 44 21L33 31H-10Z" />
        <path d="M10 25V-18" stroke="#214367" stroke-width="2" />
        <path fill="#fffdf0" d="M7-15L-16 21L7 23Z" />
        <path fill="#e97144" d="M13-13L33 20L13 22Z" />
      </g>
      <g stroke="#236078" stroke-width="2.7" fill="none" stroke-linecap="round">
        <path d="M299 62q8-4 15 3q2-8 13-9m-1 25q7-3 12 1q3-7 10-6m4-34q5-1 10 3q3-6 11-7" />
      </g>
      <Palm x={595} y={183} size={0.41} tilt={-15} />
      <Palm x={570} y={181} size={0.32} tilt={18} />
      <g transform="translate(515 152)">
        <path fill="#fff8dc" d="M0 14H42V32H0Z" />
        <path fill="#f3ab68" d="M19 14H42V32H19Z" />
        <path fill="#bd5131" d="M10 2H37L49 16H20Z" />
        <path fill="#ed7840" d="M-6 16L10 2L22 16Z" />
        <path fill="#21586b" d="M7 21H14V32H7ZM24 21H35V27H24Z" />
      </g>
      <path
        fill="#6bab58"
        d="M720 179Q675 183 658 208Q604 238 539 246Q367 276 318 300H720Z"
      />
      <Palm x={700} y={228} size={0.94} tilt={-19} />
      <Palm x={652} y={249} size={0.73} tilt={-39} />
      <path
        fill="#34805a"
        d="M397 300Q493 264 519 279Q538 246 573 266Q607 233 636 247Q664 197 720 214V300Z"
      />
      <g fill="#125d57">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path
            key={i}
            transform={"translate(640 312) rotate(" + (i * 27 - 87) + ")"}
            d="M0 0Q-28-58 0-98Q22-60 0 0Z"
          />
        ))}
      </g>
      <path fill="url(#mist)" d="M-3 0H720V300H-3Z" />
    </svg>
  );
}
