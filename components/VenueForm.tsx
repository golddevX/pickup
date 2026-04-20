import { saveVenue } from "@/lib/actions";
import { sportLabel, sportOptions, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Venue = {
  _id?: string;
  name?: string;
  address?: string;
  sportType?: string;
  defaultPrice?: number;
};

export function VenueForm({ venue, embedded = false }: { venue?: Venue; embedded?: boolean }) {
  return (
    <form action={saveVenue} className={cn("space-y-5", embedded ? "p-5 sm:p-6" : "surface p-5 sm:p-6")}>
      <input type="hidden" name="id" value={venue?._id ?? ""} />
      <div>
        <label className="label" htmlFor="name">
          {t("forms.venueName")}
        </label>
        <input className="field" id="name" name="name" defaultValue={venue?.name} required />
      </div>
      <div>
        <label className="label" htmlFor="address">
          {t("common.address")}
        </label>
        <input className="field" id="address" name="address" defaultValue={venue?.address} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sportType">
            {t("common.sport")}
          </label>
          <select className="field" id="sportType" name="sportType" defaultValue={venue?.sportType ?? "Badminton"}>
            {sportOptions.map((sport) => (
              <option key={sport} value={sport}>
                {sportLabel(sport)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="defaultPrice">
            {t("common.defaultPrice")}
          </label>
          <input
            className="field"
            id="defaultPrice"
            name="defaultPrice"
            type="number"
            min="0"
            step="1000"
            defaultValue={venue?.defaultPrice ?? 0}
          />
        </div>
      </div>
      <button className="btn-primary w-full sm:w-auto" type="submit">
        {t("forms.saveVenue")}
      </button>
    </form>
  );
}
