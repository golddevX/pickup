import { formatMoney } from "@/lib/utils";
import { t } from "@/lib/i18n";

export function FeeSummary({
  courtFee,
  confirmedCount,
  amountDue
}: {
  courtFee: number;
  confirmedCount: number;
  amountDue: number;
}) {
  return (
    <div className="surface grid grid-cols-3 gap-2 p-2 text-center">
      <div className="rounded-lg bg-paper/80 p-3">
        <p className="text-xs font-bold text-muted">{t("fee.courtFee")}</p>
        <p className="mt-1 text-sm font-black sm:text-base">{formatMoney(courtFee)}</p>
      </div>
      <div className="rounded-lg bg-paper/80 p-3">
        <p className="text-xs font-bold text-muted">{t("fee.confirmed")}</p>
        <p className="mt-1 text-sm font-black sm:text-base">{confirmedCount}</p>
      </div>
      <div className="rounded-lg bg-mint/10 p-3">
        <p className="text-xs font-bold text-mint">{t("fee.eachPays")}</p>
        <p className="mt-1 text-sm font-black text-mint sm:text-base">{formatMoney(amountDue)}</p>
      </div>
    </div>
  );
}
