import Link from "next/link";

import { OtpLoginFlow } from "@/components/auth/OtpLoginFlow";

export default function RegisterPage() {
  return (
    <div>
      <OtpLoginFlow purpose="Register" />

      <div className="mt-5 rounded-[var(--radius-sm)] border border-border bg-surface-soft px-4 py-3 text-[12.5px] leading-6 text-muted">
        با وارد کردن شماره موبایل و تایید کد پیامک‌شده، حساب شما به‌صورت خودکار ساخته می‌شود — رمز عبوری لازم نیست.
      </div>

      <p className="mt-8 text-center text-[13.5px] text-muted">
        قبلاً ثبت‌نام کرده‌اید؟{" "}
        <Link href="/auth/login" className="font-semibold text-foreground hover:underline">وارد شوید</Link>
      </p>
    </div>
  );
}
