"use client";

import { useEffect } from "react";

/**
 * Root error boundary — only triggers if the root layout itself throws, so it
 * cannot rely on globals.css or the app shell. Kept fully self-contained with
 * inline styles and its own <html>/<body>.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "16px",
          padding: "24px",
          textAlign: "center",
          fontFamily: "Tahoma, sans-serif",
          background: "#ffffff",
          color: "#080808",
        }}
      >
        <h1 style={{ fontSize: "24px", fontWeight: 800, margin: 0 }}>خطایی رخ داد</h1>
        <p style={{ maxWidth: "28rem", lineHeight: 1.8, color: "#6f6f6f", margin: 0 }}>
          در بارگذاری برنامه مشکلی پیش آمد. لطفاً دوباره تلاش کنید.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            marginTop: "8px",
            height: "48px",
            padding: "0 24px",
            borderRadius: "999px",
            border: "none",
            background: "#050505",
            color: "#ffffff",
            fontSize: "15px",
            cursor: "pointer",
          }}
        >
          تلاش مجدد
        </button>
      </body>
    </html>
  );
}
