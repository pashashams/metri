"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Check, Wallet, CreditCard, ShieldCheck, ShieldAlert, AlertTriangle, ArrowRight, ArrowLeft, Loader2, PartyPopper, Printer } from "lucide-react";
import type { Project } from "@/lib/data";
import { toman, faNum, faPercent, cn } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";
import { createInvestmentOrder, createInvestmentPayment, confirmMockPayment } from "@/hooks/use-investment";
import { useWalletSummary } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { buildPurchaseBreakdown } from "@/lib/fees/calculate-fees";
import { toPersianError } from "@/lib/api/errors";

const STEPS = ["انتخاب متراژ", "بررسی مبلغ", "تأیید قوانین", "پرداخت"];

interface SuccessResult {
  payableAmount: number;
  orderName: string;
  ownershipLot: string | null;
}

/**
 * `projectName` is the backend Property Project name (PRJ-#####); when present
 * the real order→payment→ownership flow runs. Without it (mock fallback during
 * the seedless dev phase) the flow stays a preview.
 */
export function InvestFlow({
  project,
  projectName,
  backHref,
}: {
  project: Project;
  projectName?: string;
  /** Where the "back to project" link points (defaults to the public project page). */
  backHref?: string;
}) {
  const [step, setStep] = useState(0);
  const [meters, setMeters] = useState(3);
  const [agreed, setAgreed] = useState(false);
  const [method, setMethod] = useState<"wallet" | "gateway">("gateway");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SuccessResult | null>(null);

  const wallet = useWalletSummary();
  const walletBalance = wallet.data?.balance ?? null;

  const auth = useAuth();
  const authed = Boolean(auth.data?.isAuthenticated);
  // KYC must be Approved to invest; only enforce once auth has loaded.
  const kycApproved = auth.data?.kycStatus === "Approved";
  const kycResolved = !auth.loading && Boolean(auth.data);

  // Display figures come from the shared fee config so the amount shown here
  // matches the published schedule AND the backend (purchase fee is 0). The
  // receipt then shows the backend's authoritative payableAmount.
  const breakdown = buildPurchaseBreakdown(meters, project.pricePerMeter);
  const total = breakdown.gross;
  const fee = breakdown.fee;
  const grand = breakdown.payable;
  const canNext = step === 2 ? agreed : true;

  async function handleConfirm() {
    setErrorMsg(null);
    if (!projectName) {
      setErrorMsg("این پروژه در حالت نمایشی است و امکان پرداخت واقعی وجود ندارد.");
      return;
    }
    if (kycResolved && !authed) {
      setErrorMsg("برای سرمایه‌گذاری ابتدا وارد حساب خود شوید.");
      return;
    }
    if (kycResolved && authed && !kycApproved) {
      setErrorMsg("برای سرمایه‌گذاری، احراز هویت شما باید تأیید شده باشد.");
      return;
    }
    setSubmitting(true);
    try {
      const idem = `inv-${projectName}-${meters}-${Date.now()}`;
      const order = await createInvestmentOrder(projectName, meters, `${idem}-o`);
      const pay = await createInvestmentPayment(order.order.name, `${idem}-p`);
      const confirmed = await confirmMockPayment(pay.payment.name);
      setResult({
        payableAmount: pay.payableAmount,
        orderName: confirmed.investmentOrder.name,
        ownershipLot: confirmed.ownershipLot,
      });
    } catch (err) {
      setErrorMsg(toPersianError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
      {/* Flow */}
      <div>
        {result ? (
          <div className="rounded-[var(--radius-lg)] border border-success/30 bg-success/[0.04] p-8 text-center shadow-card">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-success/30 bg-surface text-success">
              <PartyPopper className="h-7 w-7" strokeWidth={1.6} />
            </div>
            <h2 className="text-[20px] font-extrabold text-foreground">سرمایه‌گذاری با موفقیت انجام شد</h2>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-7 text-muted">
              پرداخت تأیید شد، سفارش شما نهایی و مالکیت متری شما ثبت گردید.
            </p>
            <div className="mx-auto mt-6 max-w-sm divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface text-right">
              <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                <span className="text-muted">پروژه</span>
                <span className="font-medium text-foreground">{project.title}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                <span className="text-muted">متراژ خریداری‌شده</span>
                <span className="font-medium text-foreground tnum">{faNum(meters, 1)} متر</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                <span className="text-muted">مبلغ سرمایه‌گذاری</span>
                <span className="font-medium text-foreground tnum">{toman(total)}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                <span className="text-muted">کارمزد خرید</span>
                <span className="font-medium text-foreground tnum">{fee > 0 ? toman(fee) : "بدون کارمزد"}</span>
              </div>
              <div className="flex items-center justify-between bg-surface-soft px-4 py-3 text-[14px]">
                <span className="font-bold text-foreground">مبلغ پرداخت‌شده</span>
                <span className="font-extrabold text-foreground tnum">{toman(result.payableAmount)}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                <span className="text-muted">شماره سفارش</span>
                <span className="font-medium text-foreground tnum">{result.orderName}</span>
              </div>
              {result.ownershipLot && (
                <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                  <span className="text-muted">شناسهٔ مالکیت</span>
                  <span className="font-medium text-foreground tnum">{result.ownershipLot}</span>
                </div>
              )}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/app/home" size="md">صفحهٔ اصلی</ButtonLink>
              <ButtonLink href="/app/portfolio" variant="outline" size="md">دارایی‌های من</ButtonLink>
              <button type="button" onClick={() => window.print()} className="btn-ghost btn-md">
                <Printer className="h-4 w-4" strokeWidth={1.8} /> چاپ رسید
              </button>
            </div>
          </div>
        ) : (
        <>
        {/* Steps indicator */}
        <ol className="mb-8 flex items-center">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-bold tnum transition-colors",
                    i < step ? "border-foreground bg-foreground text-primary-foreground" : i === step ? "border-foreground text-foreground" : "border-border text-muted",
                  )}
                >
                  {i < step ? <Check className="h-4 w-4" strokeWidth={2.5} /> : faNum(i + 1)}
                </span>
                <span className={cn("hidden text-[13px] sm:block", i === step ? "font-semibold text-foreground" : "text-muted")}>{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <span className={cn("mx-2 h-px flex-1", i < step ? "bg-foreground" : "bg-border")} />
              )}
            </li>
          ))}
        </ol>

        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card sm:p-7">
          {/* Step 1: meters */}
          {step === 0 && (
            <div>
              <h2 className="text-[18px] font-extrabold text-foreground">انتخاب متراژ سرمایه‌گذاری</h2>
              <p className="mt-1.5 text-[13.5px] text-muted">مقدار متری که می‌خواهید در این پروژه خریداری کنید را تعیین کنید.</p>

              <div className="mt-6 flex items-center justify-center gap-5 rounded-[var(--radius-md)] border border-border bg-surface-muted py-7">
                <button onClick={() => setMeters((m) => Math.max(1, +(m - 0.5).toFixed(1)))} className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-soft" aria-label="کاهش">
                  <Minus className="h-4 w-4" />
                </button>
                <div className="text-center">
                  <div className="text-[34px] font-extrabold text-foreground tnum">{faNum(meters, 1)}</div>
                  <div className="text-[12px] text-muted">متر مربع</div>
                </div>
                <button onClick={() => setMeters((m) => +(m + 0.5).toFixed(1))} className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-soft" aria-label="افزایش">
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[1, 3, 5, 10].map((m) => (
                  <button key={m} onClick={() => setMeters(m)} className={cn("chip tnum", meters === m && "border-foreground bg-surface-soft font-semibold")}>
                    {faNum(m)} متر
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-[var(--radius-md)] bg-surface-soft p-4 text-[14px]">
                <span className="text-muted">مبلغ کل سرمایه‌گذاری</span>
                <span className="font-extrabold text-foreground tnum">{toman(total)}</span>
              </div>
            </div>
          )}

          {/* Step 2: review */}
          {step === 1 && (
            <div>
              <h2 className="text-[18px] font-extrabold text-foreground">بررسی مبلغ سرمایه‌گذاری</h2>
              <p className="mt-1.5 text-[13.5px] text-muted">جزئیات محاسبه سرمایه‌گذاری شما را بررسی کنید.</p>
              <div className="mt-6 divide-y divide-border rounded-[var(--radius-md)] border border-border">
                {[
                  { l: "متراژ انتخابی", v: `${faNum(meters, 1)} متر` },
                  { l: "قیمت هر متر", v: toman(project.pricePerMeter) },
                  { l: "مبلغ سرمایه‌گذاری", v: toman(total) },
                  { l: "کارمزد خرید", v: fee > 0 ? toman(fee) : "بدون کارمزد" },
                ].map((r) => (
                  <div key={r.l} className="flex items-center justify-between px-4 py-3.5 text-[13.5px]">
                    <span className="text-muted">{r.l}</span>
                    <span className="font-semibold text-foreground tnum">{r.v}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-surface-soft px-4 py-4 text-[15px]">
                  <span className="font-bold text-foreground">مبلغ نهایی قابل پرداخت</span>
                  <span className="font-extrabold text-foreground tnum">{toman(grand)}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-[var(--radius-md)] border border-success/30 bg-success/5 p-4 text-[13px]">
                <span className="text-muted">بازده مورد انتظار سالانه</span>
                <span className="font-bold text-success tnum">{faPercent(project.expectedReturn)}</span>
              </div>
              <div className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg p-4 text-[12.5px] leading-6 text-muted">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-foreground" strokeWidth={1.8} />
                <span>
                  بازده مورد انتظار تضمین‌شده نیست و نقدشوندگی فوری وجود ندارد. پیش از تأیید،{" "}
                  <Link href="/risks" className="font-semibold text-foreground hover:underline">
                    ریسک‌ها
                  </Link>{" "}
                  را مطالعه کنید.
                </span>
              </div>
            </div>
          )}

          {/* Step 3: legal */}
          {step === 2 && (
            <div>
              <h2 className="text-[18px] font-extrabold text-foreground">تأیید قوانین و مقررات</h2>
              <p className="mt-1.5 text-[13.5px] text-muted">پیش از پرداخت، شرایط سرمایه‌گذاری را مطالعه و تأیید کنید.</p>
              <div className="mt-5 max-h-56 space-y-3 overflow-y-auto rounded-[var(--radius-md)] border border-border bg-surface-muted p-5 text-[13px] leading-7 text-muted">
                <p>۱. مالکیت متری شما به‌صورت رسمی و قانونی ثبت می‌شود و قابل انتقال از طریق بازار ثانویه است.</p>
                <p>۲. ارزش املاک ممکن است نوسان داشته باشد و بازده گذشته تضمینی برای آینده نیست.</p>
                <p>۳. سود حاصل از رشد ارزش ملک و درآمد اجاره به‌صورت دوره‌ای به کیف پول شما واریز می‌شود.</p>
                <p>۴. کارمزد خدمات مطابق نرخ اعلام‌شده محاسبه و در مبلغ نهایی لحاظ شده است.</p>
              </div>
              <label className="mt-5 flex items-start gap-3 text-[13.5px] leading-6 text-foreground">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 rounded border-border-strong accent-foreground" />
                <span>قوانین و مقررات سرمایه‌گذاری متری را مطالعه کرده و می‌پذیرم.</span>
              </label>
            </div>
          )}

          {/* Step 4: payment */}
          {step === 3 && (
            <div>
              <h2 className="text-[18px] font-extrabold text-foreground">روش پرداخت</h2>
              <p className="mt-1.5 text-[13.5px] text-muted">روش پرداخت مبلغ {toman(grand)} را انتخاب کنید.</p>

              {kycResolved && !authed && (
                <div className="mt-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg p-4 text-[13px] leading-6 text-muted">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-foreground" strokeWidth={1.8} />
                  <span>
                    برای تکمیل سرمایه‌گذاری ابتدا{" "}
                    <Link href="/auth/login" className="font-semibold text-foreground hover:underline">وارد حساب</Link>{" "}
                    خود شوید.
                  </span>
                </div>
              )}
              {kycResolved && authed && !kycApproved && (
                <div className="mt-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg p-4 text-[13px] leading-6 text-muted">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-foreground" strokeWidth={1.8} />
                  <span>
                    برای سرمایه‌گذاری، احراز هویت شما باید تأیید شده باشد.{" "}
                    <Link href="/app/kyc" className="font-semibold text-foreground hover:underline">تکمیل احراز هویت</Link>
                  </span>
                </div>
              )}

              <div className="mt-5 space-y-3">
                <button onClick={() => setMethod("wallet")} className={cn("flex w-full items-center justify-between rounded-[var(--radius-md)] border p-4 text-right transition-colors", method === "wallet" ? "border-foreground bg-surface-soft" : "border-border hover:bg-surface-muted")}>
                  <div className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-foreground" strokeWidth={1.7} />
                    <div>
                      <div className="text-[14px] font-bold text-foreground">پرداخت از کیف پول</div>
                      <div className="text-[12px] text-muted tnum">{walletBalance !== null ? `موجودی: ${toman(walletBalance)}` : "موجودی کیف پول"}</div>
                    </div>
                  </div>
                  <span className={cn("h-4 w-4 rounded-full border-2", method === "wallet" ? "border-foreground bg-foreground" : "border-border")} />
                </button>
                <button onClick={() => setMethod("gateway")} className={cn("flex w-full items-center justify-between rounded-[var(--radius-md)] border p-4 text-right transition-colors", method === "gateway" ? "border-foreground bg-surface-soft" : "border-border hover:bg-surface-muted")}>
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-foreground" strokeWidth={1.7} />
                    <div>
                      <div className="text-[14px] font-bold text-foreground">درگاه پرداخت اینترنتی</div>
                      <div className="text-[12px] text-muted">کارت‌های عضو شتاب</div>
                    </div>
                  </div>
                  <span className={cn("h-4 w-4 rounded-full border-2", method === "gateway" ? "border-foreground bg-foreground" : "border-border")} />
                </button>
              </div>
              <div className="mt-5 flex items-center gap-2 text-[12px] text-muted">
                <ShieldCheck className="h-4 w-4 text-success" strokeWidth={1.7} /> پرداخت شما از طریق درگاه امن انجام می‌شود.
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="mt-5 rounded-[var(--radius-sm)] border border-danger/30 bg-danger/[0.04] px-4 py-3 text-[13px] text-danger">
              {errorMsg}
            </p>
          )}

          {/* Nav buttons */}
          <div className="mt-7 flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={submitting}>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} /> مرحله قبل
              </Button>
            ) : (
              <Link href={backHref ?? `/projects/${project.id}`} className="btn-outline btn-md">
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} /> بازگشت به پروژه
              </Link>
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={() => canNext && setStep((s) => s + 1)} disabled={!canNext}>
                مرحله بعد <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
              </Button>
            ) : (
              <Button
                onClick={handleConfirm}
                disabled={submitting || (kycResolved && (!authed || !kycApproved))}
              >
                {submitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} /> در حال پردازش…</>
                ) : (
                  <>تأیید و پرداخت {toman(grand)}</>
                )}
              </Button>
            )}
          </div>
        </div>
        </>
        )}
      </div>

      {/* Project summary */}
      <aside className="lg:sticky lg:top-[88px] lg:h-fit">
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
          <PropertyImage src={project.image} alt={project.title} className="aspect-[16/9] w-full" />
          <div className="p-5">
            <h3 className="text-[16px] font-bold text-foreground">{project.title}</h3>
            <p className="mt-0.5 text-[12.5px] text-muted">{project.location}</p>
            <div className="mt-4 space-y-1">
              <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px]">
                <span className="text-muted">قیمت هر متر</span>
                <span className="font-bold text-foreground tnum">{toman(project.pricePerMeter)}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px]">
                <span className="text-muted">متراژ انتخابی</span>
                <span className="font-bold text-foreground tnum">{faNum(meters, 1)} متر</span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="text-muted">بازده مورد انتظار</span>
                <span className="font-bold text-success tnum">{faPercent(project.expectedReturn)}</span>
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <span className="text-muted">تأمین سرمایه</span>
                <span className="font-semibold text-foreground tnum">{faPercent(project.funding)}</span>
              </div>
              <ProgressBar value={project.funding} />
            </div>
            <div className="mt-4 flex items-center justify-between rounded-[var(--radius-sm)] bg-surface-soft p-3.5">
              <span className="text-[13px] text-muted">مبلغ نهایی</span>
              <span className="text-[16px] font-extrabold text-foreground tnum">{toman(grand)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
