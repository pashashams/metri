"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Loader2, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { isValidIranMobile, normalizePhone } from "@/lib/auth/phone";
import { toFa } from "@/lib/utils";

type Step = "phone" | "code";

interface Props {
  /** Internal path to land on after a successful login/registration. */
  next?: string;
  /** Affects only the on-screen wording; the backend unifies login + register. */
  purpose?: "Login" | "Register";
}

const GENERIC_ERROR = "خطایی رخ داد. لطفاً دوباره تلاش کنید.";

/** Fold Persian/Arabic digits to ASCII and keep only digits. */
function digitsOnly(value: string): string {
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code >= 0x06f0 && code <= 0x06f9) out += String(code - 0x06f0); // ۰-۹
    else if (code >= 0x0660 && code <= 0x0669) out += String(code - 0x0660); // ٠-٩
    else if (ch >= "0" && ch <= "9") out += ch;
  }
  return out;
}

function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return toFa(`${m}:${String(s).padStart(2, "0")}`);
}

export function OtpLoginFlow({ next = "/app/home", purpose = "Login" }: Props) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [normalized, setNormalized] = useState("");
  const [code, setCode] = useState("");
  const [codeLength, setCodeLength] = useState(6);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const phoneRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const lastTriedCode = useRef<string>("");

  // Focus the active step's field.
  useEffect(() => {
    if (step === "phone") phoneRef.current?.focus();
    else codeRef.current?.focus();
  }, [step]);

  // Resend cooldown countdown.
  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setInterval(() => setResendIn((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [resendIn]);

  async function sendCode(isResend: boolean) {
    if (busy) return;
    const canonical = normalizePhone(phone);
    if (!canonical) {
      setError("شماره موبایل را به‌درستی وارد کنید (مثل ۰۹۱۲۳۴۵۶۷۸۹).");
      return;
    }
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ phone: canonical, purpose }),
      });
      const env = await res.json();
      if (env?.ok) {
        setNormalized(canonical);
        setCode("");
        lastTriedCode.current = "";
        setCodeLength(Number(env.data?.codeLength) || 6);
        setResendIn(Number(env.data?.resendInSeconds) || 60);
        setStep("code");
        setInfo("کد تایید ارسال شد.");
      } else {
        setError(env?.error?.message ?? GENERIC_ERROR);
      }
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(value: string) {
    if (busy) return;
    if (value.length !== codeLength) {
      setError("کد تایید را کامل وارد کنید.");
      return;
    }
    lastTriedCode.current = value;
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ phone: normalized, code: value }),
      });
      const env = await res.json();
      if (env?.ok) {
        setInfo("ورود موفق بود. در حال انتقال…");
        router.push(next);
        router.refresh();
      } else {
        setError(env?.error?.message ?? "کد واردشده معتبر نیست یا منقضی شده است.");
        setCode("");
        codeRef.current?.focus();
      }
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setBusy(false);
    }
  }

  function onCodeChange(raw: string) {
    const next = digitsOnly(raw).slice(0, codeLength);
    setCode(next);
    if (error) setError(null);
    // Auto-submit once the full code is entered (and not already tried).
    if (next.length === codeLength && next !== lastTriedCode.current && !busy) {
      void verifyCode(next);
    }
  }

  const heading =
    step === "phone"
      ? purpose === "Register"
        ? "ثبت‌نام در متری"
        : "ورود به متری"
      : "کد تایید را وارد کنید";

  const subtitle =
    step === "phone"
      ? "شماره موبایل خود را وارد کنید؛ کد تایید با پیامک برایتان ارسال می‌شود."
      : null;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground">{heading}</h1>
      {subtitle && <p className="mt-2 text-[14px] leading-7 text-muted">{subtitle}</p>}

      {step === "phone" ? (
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void sendCode(false);
          }}
        >
          <div>
            <label htmlFor="otp-phone" className="label">
              شماره موبایل
            </label>
            <div className="relative">
              <Smartphone
                className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.7}
              />
              <input
                id="otp-phone"
                ref={phoneRef}
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                className="input num tnum pr-10 text-right placeholder:text-right"
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "otp-msg" : undefined}
                required
              />
            </div>
          </div>

          <Msg error={error} info={info} />

          <Button size="lg" className="w-full" disabled={busy || !isValidIranMobile(phone)}>
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> در حال ارسال…
              </>
            ) : (
              "دریافت کد تایید"
            )}
          </Button>
        </form>
      ) : (
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void verifyCode(code);
          }}
        >
          <p className="text-[13px] leading-7 text-muted">
            کد {toFa(codeLength)} رقمی ارسال‌شده به شماره{" "}
            <span className="num font-semibold text-foreground">{toFa(normalized)}</span> را وارد کنید.{" "}
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setError(null);
                setInfo(null);
                setCode("");
              }}
              className="font-semibold text-foreground underline-offset-2 hover:underline"
            >
              تغییر شماره
            </button>
          </p>

          <div>
            <label htmlFor="otp-code" className="label">
              کد تایید
            </label>
            <div className="relative">
              <KeyRound
                className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.7}
              />
              <input
                id="otp-code"
                ref={codeRef}
                name="one-time-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                maxLength={codeLength}
                className="input num tnum h-12 pr-10 text-center text-lg font-bold tracking-[0.45em]"
                placeholder={"–".repeat(codeLength)}
                value={code}
                onChange={(e) => onCodeChange(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "otp-msg" : undefined}
                required
              />
            </div>
          </div>

          <Msg error={error} info={info} />

          <Button size="lg" className="w-full" disabled={busy || code.length !== codeLength}>
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> در حال بررسی…
              </>
            ) : (
              "ورود به متری"
            )}
          </Button>

          <div className="flex items-center justify-center pt-1 text-[13px] text-muted">
            {resendIn > 0 ? (
              <span>
                ارسال مجدد کد تا <span className="num tnum">{formatCountdown(resendIn)}</span> دیگر
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void sendCode(true)}
                disabled={busy}
                className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:underline disabled:opacity-60"
              >
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.9} />
                ارسال مجدد کد
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

function Msg({ error, info }: { error: string | null; info: string | null }) {
  if (error) {
    return (
      <p
        id="otp-msg"
        role="alert"
        className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/[0.04] px-3.5 py-2.5 text-[13px] text-danger"
      >
        {error}
      </p>
    );
  }
  if (info) {
    return (
      <p
        id="otp-msg"
        aria-live="polite"
        className="rounded-[var(--radius-sm)] border border-success/30 bg-success/[0.05] px-3.5 py-2.5 text-[13px] text-success"
      >
        {info}
      </p>
    );
  }
  return null;
}
