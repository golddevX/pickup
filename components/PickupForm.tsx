import { savePickup } from "@/lib/platform-actions";
import { sportLabel, sportOptions, statusLabel, t } from "@/lib/i18n";

const statuses = ["open", "full", "closed", "completed", "cancelled"];

function dateInput(value?: string | Date) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export function PickupForm({ venues, pickup }: { venues: any[]; pickup?: any }) {
  return (
    <form action={savePickup} className="surface space-y-6 p-5 sm:p-6">
      <input type="hidden" name="id" value={pickup?._id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">{t("forms.title")}</label>
          <input className="field" id="title" name="title" defaultValue={pickup?.title} required />
        </div>
        <div>
          <label className="label" htmlFor="sportType">{t("common.sport")}</label>
          <select className="field" id="sportType" name="sportType" defaultValue={pickup?.sportType ?? "Badminton"}>
            {sportOptions.map((sport) => <option key={sport} value={sport}>{sportLabel(sport)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="venueId">{t("common.venue")}</label>
          <select className="field" id="venueId" name="venueId" defaultValue={String(pickup?.venueId ?? venues[0]?._id)} required>
            {venues.map((venue) => <option key={venue._id} value={venue._id}>{venue.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="date">{t("common.date")}</label>
          <input className="field" id="date" name="date" type="date" defaultValue={dateInput(pickup?.date)} required />
        </div>
        <div>
          <label className="label" htmlFor="startTime">{t("common.start")}</label>
          <input className="field" id="startTime" name="startTime" type="time" defaultValue={pickup?.startTime ?? "19:00"} required />
        </div>
        <div>
          <label className="label" htmlFor="endTime">{t("common.end")}</label>
          <input className="field" id="endTime" name="endTime" type="time" defaultValue={pickup?.endTime ?? "21:00"} required />
        </div>
        <div>
          <label className="label" htmlFor="registrationDeadline">Deadline</label>
          <input className="field" id="registrationDeadline" name="registrationDeadline" type="time" defaultValue="18:00" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-5">
        <div>
          <label className="label" htmlFor="minPlayers">Min</label>
          <input className="field" id="minPlayers" name="minPlayers" type="number" min="1" defaultValue={pickup?.minPlayers ?? 4} />
        </div>
        <div>
          <label className="label" htmlFor="maxPlayers">{t("forms.maxPlayers")}</label>
          <input className="field" id="maxPlayers" name="maxPlayers" type="number" min="1" defaultValue={pickup?.maxPlayers ?? 8} required />
        </div>
        <div>
          <label className="label" htmlFor="courtFee">{t("forms.courtFee")}</label>
          <input className="field" id="courtFee" name="courtFee" type="number" min="0" step="1000" defaultValue={pickup?.courtFee ?? 0} />
        </div>
        <div>
          <label className="label" htmlFor="extraFee">Extra fee</label>
          <input className="field" id="extraFee" name="extraFee" type="number" min="0" step="1000" defaultValue={pickup?.extraFee ?? 0} />
        </div>
        <div>
          <label className="label" htmlFor="status">{t("common.status")}</label>
          <select className="field" id="status" name="status" defaultValue={pickup?.status ?? "open"}>
            {statuses.map((status) => <option key={status} value={status}>{statusLabel(status as any)}</option>)}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-lg border border-line bg-paper/70 p-4 text-sm font-bold">
        <input type="checkbox" name="allowWaitingList" defaultChecked={pickup?.allowWaitingList ?? true} />
        Allow waiting list and automatic promotion
      </label>

      <div>
        <label className="label" htmlFor="notes">{t("common.notes")}</label>
        <textarea className="field min-h-28" id="notes" name="notes" defaultValue={pickup?.notes} />
      </div>
      <button className="btn-primary w-full sm:w-auto" type="submit">Save pickup</button>
    </form>
  );
}
