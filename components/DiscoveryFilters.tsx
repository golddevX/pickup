import { sportLabel, sportOptions } from "@/lib/i18n";

export function DiscoveryFilters({
  hosts,
  venues,
  defaults
}: {
  hosts: any[];
  venues: any[];
  defaults: Record<string, string | undefined>;
}) {
  const areas = [...new Set(venues.map((venue) => venue.area).filter(Boolean))];
  return (
    <form className="surface mb-7 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6" action="/">
      <select className="field" name="sport" defaultValue={defaults.sport ?? ""}>
        <option value="">Tất cả môn</option>
        {sportOptions.map((sport) => (
          <option key={sport} value={sport}>
            {sportLabel(sport)}
          </option>
        ))}
      </select>
      <input className="field" name="date" type="date" defaultValue={defaults.date ?? ""} />
      <select className="field" name="area" defaultValue={defaults.area ?? ""}>
        <option value="">Tất cả khu vực</option>
        {areas.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>
      <select className="field" name="host" defaultValue={defaults.host ?? ""}>
        <option value="">Tất cả host</option>
        {hosts.map((host) => (
          <option key={host._id} value={host._id}>
            {host.displayName}
          </option>
        ))}
      </select>
      <select className="field" name="venue" defaultValue={defaults.venue ?? ""}>
        <option value="">Tất cả sân</option>
        {venues.map((venue) => (
          <option key={venue._id} value={venue._id}>
            {venue.name}
          </option>
        ))}
      </select>
      <button className="btn-primary" type="submit">
        Lọc
      </button>
    </form>
  );
}
