/* ---------------------------------------------------------------------------
 * API error handling. Backend errors arrive as { ok:false, error:{code,message} }
 * with a Persian message. We surface that message; for transport/unknown errors
 * we fall back to a generic Persian message. Tracebacks are never exposed.
 * ------------------------------------------------------------------------- */

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

export const UI_ERRORS = {
  LOADING: "در حال دریافت اطلاعات...",
  GENERIC: "خطا در دریافت اطلاعات. لطفاً دوباره تلاش کنید.",
  AUTH_REQUIRED: "برای مشاهده این بخش ابتدا وارد حساب کاربری شوید.",
  EMPTY: "موردی برای نمایش وجود ندارد.",
  RETRY: "تلاش مجدد",
  TIMEOUT: "ارتباط با سرور بیش از حد طول کشید. لطفاً دوباره تلاش کنید.",
} as const;

const CODE_MESSAGES: Record<string, string> = {
  NOT_AUTHENTICATED: UI_ERRORS.AUTH_REQUIRED,
  PERMISSION_DENIED: "شما به این بخش دسترسی ندارید.",
  NO_INVESTOR_PROFILE: "پروفایل سرمایه‌گذاری برای شما ثبت نشده است.",
  NOT_FOUND: "مورد درخواستی یافت نشد.",
  TIMEOUT: UI_ERRORS.TIMEOUT,
};

/** Convert any thrown value into a Persian, user-safe error message. */
export function toPersianError(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message || CODE_MESSAGES[err.code] || UI_ERRORS.GENERIC;
  }
  if (err instanceof Error && err.name === "AbortError") {
    return UI_ERRORS.TIMEOUT;
  }
  return UI_ERRORS.GENERIC;
}

/** True when the error means "the user needs to log in". */
export function isAuthError(err: unknown): boolean {
  return err instanceof ApiError && err.code === "NOT_AUTHENTICATED";
}
