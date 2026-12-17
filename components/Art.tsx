export function PlaneArt() {
  return (
    <svg className="object" viewBox="0 0 320 300" aria-hidden="true">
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
    </svg>
  );
}
