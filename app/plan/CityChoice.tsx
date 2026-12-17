import { useMemo } from "react";
import { Choice } from "../../components/Choice";
import { cities, demoCount, regions, latin } from "./cities";

export function CityChoice({
  label,
  value,
  exclude,
  demo,
  en,
  onChange,
}: {
  label: string;
  value: number;
  exclude?: number;
  demo?: boolean;
  en: boolean;
  onChange: (city: number) => void;
}) {
  const options = useMemo(
    () =>
      cities.slice(0, demo ? demoCount : undefined).flatMap(([ru, eng], i) => {
        if (i === exclude) return [];
        const hint =
          regions[i] === ru ? undefined : en ? latin(regions[i]) : regions[i];
        return [
          {
            value: String(i),
            label: en ? eng : ru,
            hint,
            aliases: [
              ru,
              eng,
              latin(ru),
              i === 0 ? "спб" : i === 1 ? "мск" : "",
              i === 0 ? "spb" : i === 1 ? "msk" : "",
              i === 0 ? "Питер" : "",
              i === 0 ? "St Petersburg" : "",
            ],
          },
        ];
      }),
    [demo, exclude, en],
  );
  return (
    <Choice
      mode="city"
      placeholder={value === -1 ? label : undefined}
      label={label}
      en={en}
      value={String(value)}
      options={options}
      onChange={(id) => onChange(Number(id))}
    />
  );
}
