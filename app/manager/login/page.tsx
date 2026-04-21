import { loginManager } from "@/lib/actions";
import { t } from "@/lib/i18n";
import Link from "next/link";

export default async function ManagerLoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="container-page flex min-h-screen max-w-md items-center">
      <form action={loginManager} className="surface w-full space-y-5 p-6 sm:p-7">
        <div>
          <p className="text-sm font-bold uppercase text-mint">Host</p>
          <h1 className="mt-2 text-3xl font-black">Đăng nhập host</h1>
          <p className="mt-2 text-sm text-muted">Host là người quản lý buổi chơi. Không còn tách riêng manager.</p>
        </div>
        {query.error ? <p className="rounded-lg bg-coral/10 p-3 text-sm font-semibold text-coral">{t("manager.invalidLogin")}</p> : null}
        <div>
          <label className="label" htmlFor="email">
            {t("common.email")}
          </label>
          <input className="field" id="email" name="email" type="email" defaultValue="manager@pickup.local" required />
        </div>
        <div>
          <label className="label" htmlFor="password">
            {t("common.password")}
          </label>
          <input className="field" id="password" name="password" type="password" defaultValue="" required />
        </div>
        <button className="btn-primary w-full" type="submit">
          {t("manager.enterDashboard")}
        </button>
        <p className="text-center text-sm font-semibold text-muted">
          Chưa có tài khoản host?{" "}
          <Link className="text-mint hover:underline" href="/host/register">
            Đăng ký host
          </Link>
        </p>
      </form>
    </main>
  );
}
