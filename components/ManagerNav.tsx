import Link from "next/link";
import { logoutManager } from "@/lib/actions";
import { t } from "@/lib/i18n";

export function ManagerNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 shadow-sm backdrop-blur">
      <div className="container-page flex items-center justify-between py-3">
        <Link href="/manager/dashboard" className="text-lg font-black">
          {t("manager.brand")}
        </Link>
        <nav className="flex items-center gap-1 text-sm font-bold sm:gap-2">
          <Link className="rounded-lg px-3 py-2 hover:bg-white" href="/manager/dashboard">
            {t("manager.dashboard")}
          </Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white" href="/manager/venues">
            {t("manager.venues")}
          </Link>
          <form action={logoutManager}>
            <button className="rounded-lg px-3 py-2 text-muted hover:bg-white" type="submit">
              {t("manager.logout")}
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
