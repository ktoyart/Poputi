export function Art({ index: i }: { index: number }) {
  return (
    <svg className="object" viewBox="0 0 320 300" aria-hidden="true">
      {i === 0 ? (
        <g transform="rotate(13 160 150)">
          <path
            d="M66 79L200 41 266 71 266 258 201 276 66 253Z"
            fill="#9460de"
          />
          <path d="M66 79L201 96V276L66 253" fill="#eac2ff" />
          <path d="M51 74L111 51 272 63V83L201 108 51 91" fill="#915adb" />
          <path d="M51 74L201 91V108L51 91" fill="#be89ff" />
          <path d="M51 74L119 48 272 63 201 91Z" fill="#ffedff" />
          <g transform="matrix(1 .11 0 1 77 17)">
            <rect y="11" width="116" height="48" rx="8" fill="#ff6926" />
            <rect x="-5" y="12" width="116" height="48" rx="8" fill="#ffa680" />
            <text
              x="53"
              y="47"
              textAnchor="middle"
              fontSize="31"
              fontWeight="900"
              fill="#190066"
            >
              HOTEL
            </text>
          </g>
          {Array.from({ length: 15 }, (_, j) => {
            const x = j % 5,
              y = Math.floor(j / 5);
            return (
              <g
                key={j}
                transform={
                  x < 3
                    ? "translate(" +
                      (83 + x * 39) +
                      " " +
                      (108 + x * 5 + y * 38) +
                      ") skewY(7)"
                    : "translate(" +
                      (211 + (x - 3) * 27) +
                      " " +
                      (121 - (x - 3) * 10 + y * 39) +
                      ") skewY(-19)"
                }
              >
                <rect
                  width={x < 3 ? 22 : 16}
                  height="26"
                  rx="3"
                  fill={j % 4 ? "#372184" : "#fff3af"}
                />
                <path
                  d="M0 26V0H16"
                  stroke="#7144be"
                  strokeWidth="3"
                  fill="none"
                />
              </g>
            );
          })}
          <path d="M99 259V217L166 227V270" fill="#270976" />
          <path d="M89 207L180 219 166 237 75 225" fill="#ff8145" />
          <path
            d="M105 209L91 227M138 213L124 231M170 218L156 235"
            stroke="#fff1eb"
            strokeWidth="14"
          />
        </g>
      ) : i === 1 ? (
        <g transform="rotate(-32 160 150)">
          <path d="M144 148L69 28 103 29 217 142" fill="#b9c9de" />
          <path d="M74 139L33 73H13L25 158" fill="#ff6725" />
          <path
            d="M22 131H247Q276 131 303 158Q316 182 263 182H96L19 157Q10 151 22 131"
            fill="#c7dce3"
          />
          <path
            d="M19 131H248Q274 131 301 156Q305 166 269 166H84L14 150Z"
            fill="#fffdf7"
          />
          <path d="M260 136L286 144 296 153H267Z" fill="#163959" />
          {Array.from({ length: 12 }, (_, j) => (
            <rect
              key={j}
              x={77 + j * 15}
              y="144"
              width="7"
              height="10"
              rx="3"
              fill="#173454"
            />
          ))}
          <rect x="112" y="208" width="58" height="30" rx="12" fill="#ff772d" />
          <ellipse cx="161" cy="223" rx="9" ry="15" fill="#ffc48e" />
          <ellipse cx="162" cy="223" rx="6" ry="11" fill="#123545" />
          <path d="M147 158H222L96 274H59Z" fill="#b0c9d6" />
          <path d="M143 158H214L92 268H59Z" fill="#f3f6ff" />
          <path d="M59 268L64 243 92 268Z" fill="#ff6725" />
        </g>
      ) : i === 2 ? (
        <g transform="rotate(26 160 150)">
          <path
            d="M47 64H276V119A30 30 0 0 0 276 179V238H47V179A30 30 0 0 0 47 119Z"
            fill="#013330"
          />
          <path
            d="M55 56H284V111A30 30 0 0 0 284 171V230H55V171A30 30 0 0 0 55 111Z"
            fill="#fff1eb"
          />
          <path
            d="M207 60V228"
            stroke="#013330"
            strokeWidth="5"
            strokeDasharray="9"
          />
          <path
            d="M133 80L149 122 194 123 158 151 170 196 133 169 95 196 108 151 73 123 117 122Z"
            fill="#013330"
          />
        </g>
      ) : (
        <g transform="rotate(14 160 150)">
          <rect
            x="121"
            y="15"
            width="74"
            height="85"
            rx="13"
            stroke="currentColor"
            strokeWidth="14"
            fill="none"
          />
          <rect x="83" y="237" width="153" height="40" rx="17" />
          <rect x="48" y="62" width="233" height="195" rx="37" fill="#b03d07" />
          <rect x="40" y="62" width="212" height="195" rx="37" fill="#ff671c" />
          {[80, 125, 170, 215].map((x) => (
            <rect
              key={x}
              x={x}
              y="89"
              width="14"
              height="140"
              rx="7"
              fill="#de4800"
            />
          ))}
          <circle cx="182" cy="130" r="44" fill="#fff1eb" />
          <path d="M150 140L213 104 189 162 178 139Z" />
        </g>
      )}
    </svg>
  );
}
