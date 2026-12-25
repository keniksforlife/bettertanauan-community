import { h } from "preact";
export default function icon(
  _name: string,
  paths: [string, Record<string, string>][],
) {
  return ({ size = 24, ...props }: { size?: number }) =>
    h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        ...props,
      },
      paths.map(([tag, attrs]) => h(tag, attrs)),
    );
}
