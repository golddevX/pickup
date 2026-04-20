import { saveSession } from "@/lib/actions";
import { sportLabel, sportOptions, statusLabel, t } from "@/lib/i18n";

const statuses = ["open", "full", "closed", "completed"];

type Venue = { _id: string; name: string; sportType: string; defaultPrice: number };
type Session = {
  _id?: string;
  title?: string;
  sportType?: string;
  date?: string | Date;
  startTime?: string;
  endTime?: string;
  venueId?: string;
  maxPlayers?: number;
  courtFee?: number;
  status?: string;
  notes?: string;
};

function dateInput(value?: string | Date) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export function SessionForm({ venues, session }: { venues: Venue[]; session?: Session }) {
  return (
    <form action={saveSession} className="surface space-y-5 p-5 sm:p-6">
      <input type="hidden" name="id" value={session?._id ?? ""} />
      <div>
        <label className="label" htmlFor="title">
          {t("forms.title")}
        </label>
        <input className="field" id="title" name="title" defaultValue={session?.title} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sportType">
            {t("common.sport")}
          </label>
          <select className="field" id="sportType" name="sportType" defaultValue={session?.sportType ?? "Badminton"}>
            {sportOptions.map((sport) => (
              <option key={sport} value={sport}>
                {sportLabel(sport)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="venueId">
            {t("common.venue")}
          </label>
          <select className="field" id="venueId" name="venueId" defaultValue={session?.venueId ?? venues[0]?._id} required>
            {venues.map((venue) => (
              <option key={venue._id} value={venue._id}>
                {venue.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="date">
            {t("common.date")}
          </label>
          <input className="field" id="date" name="date" type="date" defaultValue={dateInput(session?.date)} required />
        </div>
        <div>
          <label className="label" htmlFor="startTime">
            {t("common.start")}
          </label>
          <input className="field" id="startTime" name="startTime" type="time" defaultValue={session?.startTime ?? "19:00"} required />
        </div>
        <div>
          <label className="label" htmlFor="endTime">
            {t("common.end")}
          </label>
          <input className="field" id="endTime" name="endTime" type="time" defaultValue={session?.endTime ?? "21:00"} required />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="maxPlayers">
            {t("forms.maxPlayers")}
          </label>
          <input className="field" id="maxPlayers" name="maxPlayers" type="number" min="1" defaultValue={session?.maxPlayers ?? 8} required />
        </div>
        <div>
          <label className="label" htmlFor="courtFee">
            {t("forms.courtFee")}
          </label>
          <input className="field" id="courtFee" name="courtFee" type="number" min="0" step="1000" defaultValue={session?.courtFee ?? 0} />
        </div>
        <div>
          <label className="label" htmlFor="status">
            {t("common.status")}
          </label>
          <select className="field" id="status" name="status" defaultValue={session?.status ?? "open"}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status as any)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="notes">
          {t("common.notes")}
        </label>
        <textarea className="field min-h-24" id="notes" name="notes" defaultValue={session?.notes} />
      </div>
      <button className="btn-primary w-full sm:w-auto" type="submit" disabled={venues.length === 0}>
        {t("forms.saveSession")}
      </button>
    </form>
  );
}
