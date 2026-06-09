import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ShieldCheck, TrendingUp, FileCheck2 } from "lucide-react";
import { IMAGES } from "@/lib/data";

// Auth screens (login/register) should never be indexed.
export const metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-[13px] text-muted hover:text-foreground">
            بازگشت به خانه
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <p className="text-center text-[12px] text-muted-foreground">
          تمامی حقوق این وب‌سایت متعلق به ملک متری است.
        </p>
      </div>

      {/* Visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <PropertyImage src={IMAGES.hero} alt="ملک متری" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-primary-foreground">
          <h2 className="text-[26px] font-extrabold leading-snug">
            سرمایه‌گذاری متری در املاک،
            <br /> شفاف و هوشمند
          </h2>
          <p className="mt-3 max-w-md text-[14px] leading-7 text-white/80">
            مالکیت واقعی و رسمی از رشد ارزش املاک در بهترین مناطق تهران.
          </p>
          <ul className="mt-6 space-y-3 text-[13.5px]">
            <li className="flex items-center gap-2.5"><ShieldCheck className="h-4 w-4" /> مالکیت واقعی و ثبت در سند رسمی</li>
            <li className="flex items-center gap-2.5"><TrendingUp className="h-4 w-4" /> میانگین بازده سالانه ۳۲.۶٪</li>
            <li className="flex items-center gap-2.5"><FileCheck2 className="h-4 w-4" /> شفافیت کامل اسناد و گزارش‌ها</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
