/**
 * The phone-sized app frame. On mobile it fills the screen; on desktop/laptop
 * the same mobile UI is centered inside a ~440px column on a neutral canvas,
 * with a subtle border + shadow (desktop only). This is what makes /app/*
 * always read as a real mobile app — never a stretched desktop dashboard.
 *
 * Children are laid out as a flex column (sticky AppHeader, flex-1 main, sticky
 * AppBottomNav), so the header/nav stay within the frame, not the whole window.
 * RTL is inherited from the root <html dir="rtl">.
 */
export function AppViewport({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen justify-center bg-[#f4f4f2]">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col bg-surface-soft sm:border-x sm:border-border sm:shadow-[0_10px_60px_-20px_rgba(0,0,0,0.22)]">
        {children}
      </div>
    </div>
  );
}
