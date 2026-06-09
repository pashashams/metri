import Link from "next/link";
import { User, Smartphone, CreditCard, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">ساخت حساب کاربری</h1>
      <p className="mt-2 text-[14px] text-muted">
        در کمتر از چند دقیقه ثبت‌نام کنید و سرمایه‌گذاری را آغاز کنید.
      </p>

      <div className="mt-5 rounded-[var(--radius-sm)] border border-border bg-surface-soft px-4 py-3 text-[12.5px] leading-6 text-muted">
        ثبت‌نام خودکار به‌زودی فعال می‌شود. در حال حاضر حساب‌های کاربری توسط تیم ملک متری ایجاد می‌شوند؛ اگر حساب دارید
        <Link href="/auth/login" className="mx-1 font-semibold text-foreground hover:underline">وارد شوید</Link>.
      </div>

      <form className="mt-6 space-y-4">
        <div>
          <label htmlFor="reg-name" className="label">نام و نام خانوادگی</label>
          <div className="relative">
            <User className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input id="reg-name" name="name" autoComplete="name" className="input pr-10" placeholder="مثال: علی محمدی" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-mobile" className="label">شماره موبایل</label>
          <div className="relative">
            <Smartphone className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input id="reg-mobile" name="mobile" autoComplete="tel" className="input pr-10 tnum" placeholder="۰۹۱۲۳۴۵۶۷۸۹" inputMode="tel" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-nid" className="label">کد ملی</label>
          <div className="relative">
            <CreditCard className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input id="reg-nid" name="nationalId" className="input pr-10 tnum" placeholder="۰۰۱۲۳۴۵۶۷۸" inputMode="numeric" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-pwd" className="label">رمز عبور</label>
          <div className="relative">
            <Lock className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
            <input id="reg-pwd" name="password" type="password" autoComplete="new-password" className="input pr-10" placeholder="حداقل ۸ کاراکتر" />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-[13px] leading-6 text-muted">
          <input type="checkbox" className="mt-1 h-4 w-4 rounded border-border-strong accent-foreground" />
          <span>
            <Link href="/faq" className="font-semibold text-foreground hover:underline">قوانین و مقررات</Link> و سیاست حریم خصوصی ملک متری را می‌پذیرم.
          </span>
        </label>

        <Button type="button" size="lg" className="w-full">ثبت‌نام</Button>
      </form>

      <p className="mt-8 text-center text-[13.5px] text-muted">
        حساب کاربری دارید؟{" "}
        <Link href="/auth/login" className="font-semibold text-foreground hover:underline">وارد شوید</Link>
      </p>
    </div>
  );
}
