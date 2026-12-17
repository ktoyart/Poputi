import { PlaneArt } from "./Art";

function Skyline() {
  return (
    <svg viewBox="0 0 320 100" aria-hidden="true">
      <path
        fill="#fff"
        d="M22 35a10 10 0 0 1 11-10 15 15 0 0 1 29 1 9 9 0 0 1 10 9Zm165-12a7 7 0 0 1 8-7 11 11 0 0 1 21 1 7 7 0 0 1 8 6Z"
      />
      <path fill="#99d4ba" d="M0 76Q30 76 63 55T152 64T240 66T320 76V100H0Z" />
      <path
        fill="#488e79"
        d="M0 88h15V65h18V54h14v34h25V72h16v16h46V70h16V58h16v30h41V73h22V60h13v28h49V70h17v18h12v12H0Z"
      />
      <g fill="#17473a">
        <path d="M0 96h24V80l14-10 14 10v16h42V55h9V45h16v10h9v41h51V76h31v20h38V75q0-13 12-17l5-17 5 17q12 4 12 17v21h38v4H0Z" />
        <path stroke="#17473a" strokeWidth="3" d="M111 48V32m154 20V35" />
      </g>
      <path
        stroke="#f5e098"
        strokeWidth="4"
        strokeDasharray="5 5"
        d="M102 62v30m9-30v30m9-30v30m136-14v14m9-14v14m9-14v14M33 84v6m10-6v6m145-7v9m12-9v9"
      />
      <path fill="#baf24a" d="M112 32h14l-4 4 4 4h-14Z" />
    </svg>
  );
}

export function TravelLoader({
  title,
  compact = false,
}: {
  title: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      className={compact ? "travelLoader compact" : "travelLoader"}
    >
      <div className="travelScene" aria-hidden="true">
        <div className="travelHorizon">
          <Skyline />
          <Skyline />
        </div>
        <PlaneArt />
      </div>
      <strong>
        {title}
        <span aria-hidden="true">…</span>
      </strong>
    </div>
  );
}
