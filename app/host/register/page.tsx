import Link from "next/link";
import { registerHost } from "@/lib/actions";

export default async function HostRegisterPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="container-page flex min-h-screen max-w-lg items-center">
      <form action={registerHost} className="surface w-full space-y-5 p-6 sm:p-7">
        <div>
          <p className="text-sm font-bold uppercase text-mint">Host</p>
          <h1 className="mt-2 text-3xl font-black">Đăng ký host</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Tạo tài khoản host để mở buổi chơi, quản lý người đăng ký và theo dõi thanh toán.
          </p>
        </div>
        {query.error ? (
          <p className="rounded-lg bg-coral/10 p-3 text-sm font-semibold text-coral">
            Không thể đăng ký. Kiểm tra email, mật khẩu tối thiểu 6 ký tự hoặc email đã tồn tại.
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Tên của bạn</label>
            <input className="field" id="name" name="name" required />
          </div>
          <div>
            <label className="label" htmlFor="displayName">Tên host / nhóm</label>
            <input className="field" id="displayName" name="displayName" placeholder="Pickup Thảo Điền" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="field" id="email" name="email" type="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Mật khẩu</label>
          <input className="field" id="password" name="password" type="password" minLength={6} required />
        </div>
        <div>
          <label className="label" htmlFor="areas">Khu vực hay tổ chức</label>
          <input className="field" id="areas" name="areas" placeholder="Thảo Điền, Quận 7" />
        </div>
        <div>
          <label className="label" htmlFor="bio">Mô tả ngắn</label>
          <textarea className="field min-h-24" id="bio" name="bio" placeholder="Nhóm pickup thân thiện, rõ tiền sân, đúng giờ." />
        </div>
        <button className="btn-primary w-full" type="submit">
          Tạo host và vào dashboard
        </button>
        <p className="text-center text-sm font-semibold text-muted">
          Đã có tài khoản?{" "}
          <Link className="text-mint hover:underline" href="/host/login">
            Đăng nhập
          </Link>
        </p>
      </form>
    </main>
  );
}
