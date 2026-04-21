import { CheckCircle2, Clock3, Phone } from "lucide-react";
import { updatePickupPayment } from "@/lib/platform-actions";
import { StatusBadge } from "@/components/StatusBadge";
import { formatMoney } from "@/lib/utils";
import { t } from "@/lib/i18n";

export function PickupPlayerList({ players, pickupId }: { players: any[]; pickupId: string }) {
  if (players.length === 0) {
    return <div className="p-8 text-center text-sm font-semibold text-muted">{t("playerList.empty")}</div>;
  }
  const groups = [
    { key: "confirmed", label: t("status.confirmed"), icon: CheckCircle2, players: players.filter((player) => player.status === "confirmed") },
    { key: "waiting", label: t("status.waiting"), icon: Clock3, players: players.filter((player) => player.status === "waiting") }
  ];
  return (
    <div className="space-y-5">
      {groups.map(({ key, label, icon: Icon, players: groupPlayers }) => groupPlayers.length ? (
        <section key={key} className="space-y-3">
          <p className="flex items-center gap-2 text-sm font-black text-muted">
            <Icon size={16} className={key === "confirmed" ? "text-mint" : "text-gold"} />
            {label} · {groupPlayers.length}
          </p>
          {groupPlayers.map((player) => (
            <div key={player._id} className="rounded-lg border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black">{player.playerName}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                    <Phone size={14} /> {player.playerPhone}
                  </p>
                </div>
                <StatusBadge status={player.status} />
              </div>
              <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg bg-paper/75 p-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-muted">{t("common.amountDue")}</p>
                  <p className="font-black">{formatMoney(player.amountDue)}</p>
                </div>
                <form action={updatePickupPayment.bind(null, player._id, pickupId)} className="flex items-center gap-2">
                  <select className="field py-2" name="paymentStatus" defaultValue={player.paymentStatus}>
                    <option value="unpaid">{t("status.unpaid")}</option>
                    <option value="paid">{t("status.paid")}</option>
                    <option value="waived">{t("status.waived")}</option>
                  </select>
                  <select className="field py-2" name="paymentMethod" defaultValue={player.paymentMethod ?? "cash"}>
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank transfer</option>
                    <option value="other">Other</option>
                  </select>
                  <button className="btn-secondary py-2" type="submit">{t("common.save")}</button>
                </form>
              </div>
            </div>
          ))}
        </section>
      ) : null)}
    </div>
  );
}
