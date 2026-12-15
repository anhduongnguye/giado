import type { ReactNode } from "react";

const ink = "#35241f";
const paper = "#fff9ee";
const gold = "#e3aa67";
const red = "#ac1c11";

function Phone({ children }: { children: ReactNode }) {
  return (
    <g>
      <rect x="-29" y="-54" width="62" height="110" rx="9" fill={gold} />
      <rect x="-30" y="-55" width="60" height="110" rx="9" fill={ink} />
      <rect
        x="-26"
        y="-51"
        width="52"
        height="102"
        rx="6"
        stroke="none"
        fill={paper}
      />
      <g stroke="none">{children}</g>
      <path d="M-6 -47H6 M-9 47H9" strokeWidth="3" />
    </g>
  );
}

function Navigation() {
  return (
    <Phone>
      <path d="M-26 -37H26V40H-26Z" fill="#f3d9b2" />
      <path
        d="M-26 -12 26 14M-26 19 26 -18M-19 -37 16 40M26 27 0 40"
        stroke={paper}
        strokeWidth="5"
      />
      <path d="M-11 29V7L10 -7V-19" fill="none" stroke={red} strokeWidth="4" />
      <path d="M10 -12Q-5 -28 10 -32Q25 -28 10 -12" fill={red} />
      <circle cx="10" cy="-25" r="3" fill={paper} />
      <path d="M-11 19 -19 35 -11 31 -3 35Z" fill={ink} />
    </Phone>
  );
}

function Clamp() {
  return (
    <g fill={ink}>
      <path d="M-31 31H31V41H-31Z" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <rect x="26" y="5" width="13" height="33" rx="4" fill={gold} />
          <rect x="23" y="4" width="11" height="33" rx="4" />
          <path d="M28 12V26" stroke={paper} strokeWidth="1.5" />
        </g>
      ))}
    </g>
  );
}

function DeskStand() {
  return (
    <g>
      <path
        d="M106 162 168 151 211 165 211 171 132 182 89 170V164Z"
        fill={gold}
      />
      <path d="M89 164 166 153 211 165 132 176Z" />
      <path d="M143 115 163 112 177 158 157 163Z" fill={ink} />
      <path d="M148 115 156 113 171 158 162 160Z" fill={gold} />
      <g transform="matrix(1 -.13 -.2 1 138 87)">
        <rect x="-73" y="-50" width="151" height="105" rx="9" fill={gold} />
        <rect x="-74" y="-51" width="148" height="103" rx="9" fill={ink} />
        <rect x="-68" y="-45" width="136" height="91" rx="4" />
        <g stroke="none">
          <circle cx="28" cy="-17" r="17" fill="#e8883c" />
          <path d="M-68 13 -40 -5 -22 6 18 -11 68 8V43H-68Z" fill="#efc18a" />
          <path d="M-68 31 -13 -27 15 3 29 7 68 28V43H-68Z" fill={red} />
          <path d="M-35 -4 -13 -27 7 -5 -8 -11 -13 -6 -18 -12Z" />
          <path d="M-68 18Q-36 17 -9 31T68 18V43H-68Z" fill={ink} />
        </g>
        <path d="M-58 -21H-36M33 1H58M40 -4H53" stroke={paper} />
        <path d="M-45 54V45H-29V54ZM26 54V45H42V54Z" fill={gold} />
      </g>
    </g>
  );
}

function BikeMount() {
  return (
    <g>
      <path
        d="M42 123H84Q96 123 112 155H168Q184 123 196 123H238"
        fill="none"
        strokeWidth="16"
      />
      <path
        d="M42 121H84Q96 121 112 153H168Q184 121 196 121H238"
        fill="none"
        stroke={gold}
        strokeWidth="8"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(140 0) scale(${side} 1)`}>
          <path d="M51 121 68 81" />
          <path d="M60 87Q50 65 90 65Q103 71 85 83Z" fill={ink} />
          <path d="M63 80Q68 69 90 69L83 77Z" fill={paper} stroke="none" />
          <rect x="58" y="112" width="52" height="22" rx="5" fill={ink} />
          <path
            d="M72 116V130M79 116V130M86 116V130M93 116V130M100 116V130"
            stroke={gold}
            strokeWidth="1.5"
          />
          <rect x="49" y="108" width="14" height="29" rx="3" />
          <path d="M56 114V121" stroke={red} strokeWidth="4" />
          <path d="M62 133 101 146" strokeWidth="4" />
        </g>
      ))}
      <rect x="114" y="142" width="52" height="26" rx="8" fill={ink} />
      <circle cx="140" cy="154" r="8" fill={gold} />
      <g transform="translate(140 87)">
        <Navigation />
        <Clamp />
      </g>
    </g>
  );
}

function CarMount() {
  return (
    <g>
      <rect x="48" y="82" width="184" height="74" rx="19" fill={gold} />
      <rect x="48" y="77" width="184" height="73" rx="19" />
      <rect x="55" y="84" width="170" height="59" rx="13" fill={ink} />
      {[94, 104, 114, 124, 134].map((y) => (
        <path key={y} d={`M64 ${y}H216`} stroke={paper} strokeWidth="3" />
      ))}
      <rect x="71" y="108" width="26" height="10" rx="4" fill={gold} />
      <rect x="185" y="108" width="26" height="10" rx="4" fill={gold} />
      <g transform="translate(141 94) rotate(10) scale(1.12)">
        <Navigation />
        <Clamp />
      </g>
    </g>
  );
}

function Tripod() {
  return (
    <g>
      <path d="M136 77H144V171H136Z" />
      <path d="M133 118 78 175H91L141 127 189 175H202L147 118Z" fill={gold} />
      <path
        d="M86 167 78 175H91L98 167ZM182 167 189 175H202L194 167Z"
        fill={ink}
      />
      <rect x="130" y="86" width="20" height="38" rx="4" fill={ink} />
      <path d="M140 95V113" stroke={gold} strokeWidth="4" />
      <g transform="translate(140 64) rotate(90) scale(1.17)">
        <Phone>
          <circle r="19" fill={gold} />
          <circle r="13" fill={ink} />
          <circle r="9" fill={red} />
          <circle cx="-4" cy="-4" r="4" />
          <path
            d="M-16 -24V-34H-7M16 -24V-34H7M-16 24V34H-7M16 24V34H7"
            fill="none"
            stroke={ink}
          />
        </Phone>
      </g>
      <rect x="125" y="25" width="30" height="9" rx="3" fill={gold} />
      <rect x="125" y="94" width="30" height="9" rx="3" fill={gold} />
    </g>
  );
}

function AccessoryBox() {
  return (
    <g>
      <path d="M79 72 140 42 201 72 140 104Z" />
      <path d="M79 72V136L140 169V104Z" fill={gold} />
      <path d="M201 72V136L140 169V104Z" />
      <path d="M104 60 120 52 181 83V109L165 117V91Z" fill={ink} />
    </g>
  );
}

const drawings: Record<string, () => ReactNode> = {
  "gia-do-dien-thoai-ipad-cao-cap": DeskStand,
  "gia-do-gan-xe-may": BikeMount,
  "gia-do-gan-xe-hoi": CarMount,
  "gay-chup-hinh": Tripod,
};

export function CategoryArt({ slug }: { slug: string }) {
  const Drawing = Object.hasOwn(drawings, slug) ? drawings[slug] : AccessoryBox;
  return (
    <svg viewBox="0 0 280 200" aria-hidden="true" className="w-full">
      <circle cx="140" cy="99" r="78" fill={red} />
      <path
        d="M22 86H89M39 79H74M187 57H252M204 50H234M18 146H87M193 139H258"
        stroke="#e9ba82"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="140" cy="177" rx="84" ry="6" fill="#e8c7a0" opacity=".55" />
      <g
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={paper}
        className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1"
      >
        <Drawing />
      </g>
    </svg>
  );
}
