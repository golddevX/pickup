import { cancelPickupRegistration, registerForPickup } from "@/lib/platform-actions";
import { StatusBadge } from "@/components/StatusBadge";
import { t } from "@/lib/i18n";

export function PickupRegistrationForm({
  pickupId,
  player,
  disabled
}: {
  pickupId: string;
  player?: any;
  disabled?: boolean;
}) {
  if (player && player.status !== "cancelled") {
    return (
      <div className="surface space-y-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{t("registration.yourRegistration")}</p>
            <h3 className="text-xl font-black">{player.playerName}</h3>
          </div>
          <StatusBadge status={player.status} />
        </div>
        <form action={cancelPickupRegistration.bind(null, pickupId)}>
          <input type="hidden" name="playerPhone" value={player.playerPhone} />
          <button className="btn-danger w-full" type="submit">
            {t("registration.cancel")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <form action={registerForPickup.bind(null, pickupId)} className="surface space-y-5 p-5 sm:p-6">
      <div>
        <h3 className="text-xl font-black">{t("registration.joinTitle")}</h3>
        <p className="mt-1 text-sm leading-6 text-muted">{t("registration.joinText")}</p>
      </div>
      <div>
        <label className="label" htmlFor="playerName">{t("registration.playerName")}</label>
        <input className="field" id="playerName" name="playerName" placeholder={t("registration.playerPlaceholder")} required />
      </div>
      <div>
        <label className="label" htmlFor="playerPhone">{t("common.phone")}</label>
        <input className="field" id="playerPhone" name="playerPhone" placeholder={t("registration.phonePlaceholder")} required />
      </div>
      <button className="btn-primary w-full" type="submit" disabled={disabled}>
        {disabled ? t("registration.closed") : t("registration.submit")}
      </button>
    </form>
  );
}
