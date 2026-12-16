import { TravelLoader } from "../components/TravelLoader";

export default function Loading() {
  return (
    <div className="mx-auto mt-12 max-w-sm px-5">
      <TravelLoader title="Загружаем поездку" />
    </div>
  );
}
