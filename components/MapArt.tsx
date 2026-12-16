import { Fly } from "./Fly";
import { BedDouble, Plane, Ticket } from "lucide-react";
export function MapArt({ en }: { en: boolean }) {
  return (
    <Fly>
      <svg
        viewBox="0 0 760 545"
        role="img"
        aria-label={
          en
            ? "Folded city map with a trip route"
            : "Складная карта города с маршрутом поездки"
        }
      >
        <defs>
          <filter id="blur" x="-40%" width="180%" y="-150%" height="400%">
            <feGaussianBlur stdDeviation="13" />
          </filter>
          {[0, 1, 2].map((n) => (
            <clipPath id={"fold" + n} key={n}>
              <rect x={220 * n} width="220.5" height="360" />
            </clipPath>
          ))}
          <g id="paper">
            <image href="/city.svg" width="660" height="360" />
            <path
              d="M98 114C110 198 30 223 122 267S242 228 321 220S452 312 538 235S543 155 570 109"
              stroke="#ff570a"
              strokeWidth="9"
              strokeDasharray="13 15"
              strokeLinecap="round"
              fill="none"
            />
            {[
              [98, 114],
              [321, 220],
              [570, 109],
            ].map(([x, y]) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r="14"
                fill="white"
                stroke="#ff5300"
                strokeWidth="8"
              />
            ))}
            <rect
              width="660"
              height="360"
              fill="none"
              stroke="white"
              strokeWidth="21"
            />
          </g>
        </defs>
        <path
          d="M35 411L247 496 451 428 660 490 704 313 103 279Z"
          fill="#963900"
          opacity=".19"
          filter="url(#blur)"
        />
        {[
          "matrix(.96 .34 -.25 .81 108 115)",
          "matrix(.96 -.30 -.25 .81 108 255.8)",
          "matrix(.96 .27 -.25 .81 108 5)",
        ].map((m, n) => (
          <g key={m} transform={m} clipPath={"url(#fold" + n + ")"}>
            <use href="#paper" />
            <rect
              width="660"
              height="360"
              fill={n === 1 ? "#56332c" : "#fff"}
              opacity={n === 1 ? 0.13 : 0.03}
            />
          </g>
        ))}
        <ellipse
          cx="361"
          cy="334"
          rx="43"
          ry="11"
          fill="#983400"
          opacity=".4"
          filter="url(#blur)"
        />
        <image
          className="pin"
          href="/pin.svg"
          width="204"
          height="267"
          x="264"
          y="66"
          transform="rotate(10 353 333)"
        />
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="8 10"
        >
          <path d="M25 196C135 140 48 38 107 49S94 180 228 67" />
        </g>
        <path
          d="M199 58L289 22 248 105 232 76 261 42 222 69Z"
          fill="currentColor"
        />
      </svg>
      {[Plane, BedDouble, Ticket].map((Icon, i) => (
        <a
          key={i}
          href={"/plan?type=" + [1, 0, 2][i] + (en ? "&lang=en" : "")}
          className={"marker m" + i}
          aria-label={
            [
              en ? "Flights" : "Билеты",
              en ? "Hotels" : "Отели",
              en ? "Activities" : "Развлечения",
            ][i]
          }
        >
          <Icon size="1.25em" />
          {
            (en
              ? ["Flights", "Hotels", "Museums"]
              : ["Рейсы", "Отели", "Музеи"])[i]
          }
        </a>
      ))}
    </Fly>
  );
}
