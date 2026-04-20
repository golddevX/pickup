import { CheckCircle2, Clock3, Phone } from "lucide-react";
import { updatePayment } from "@/lib/actions";
import { formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { t } from "@/lib/i18n";

type Player = {
  _id: string;
  playerName: string;
  playerPhone: string;
  status: "confirmed" | "waiting" | "cancelled";
  paymentStatus: "paid" | "unpaid";
  amountDue: number;
};

export function PlayerList({ players, sessionId }: { players: Player[]; sessionId: string }) {
  if (players.length === 0) {
    return <div className="surface p-8 text-center text-sm font-semibold text-muted">{t("playerList.empty")}</div>;
  }

  const confirmed = players.filter((player) => player.status === "confirmed");
  const waiting = players.filter((player) => player.status === "waiting");
  const groups = [
    { key: "confirmed", icon: CheckCircle2, items: confirmed, label: t("status.confirmed") },
    { key: "waiting", icon: Clock3, items: waiting, label: t("status.waiting") }
  ];

  return (
    <div className="space-y-5">
      {groups.map(({ key, icon: Icon, items, label }) =>
        items.length > 0 ? (
          <section key={key} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-black text-muted">
              <Icon size={16} className={key === "confirmed" ? "text-mint" : "text-gold"} />
              {label} · {items.length}
            </div>
            {items.map((player) => (
              <div key={player._id} className="surface p-4 transition duration-200 hover:shadow-soft">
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
                  {player.status === "confirmed" ? (
                    <form action={updatePayment.bind(null, player._id, sessionId)} className="flex items-center gap-2">
                      <select className="field py-2" name="paymentStatus" defaultValue={player.paymentStatus}>
                        <option value="unpaid">{t("status.unpaid")}</option>
                        <option value="paid">{t("status.paid")}</option>
                      </select>
                      <button className="btn-secondary py-2" type="submit">
                        {t("common.save")}
                      </button>
                    </form>
                  ) : (
                    <StatusBadge status={player.paymentStatus} />
                  )}
                </div>
              </div>
            ))}
          </section>
        ) : null
      )}
    </div>
  );
}
