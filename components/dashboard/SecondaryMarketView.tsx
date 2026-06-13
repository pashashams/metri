"use client";

import { useMemo, useState } from "react";
import { Repeat, TrendingUp, Ruler, ShieldAlert, ArrowLeftRight, Loader2 } from "lucide-react";

import { toman, faNum, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/dashboard/widgets";
import { ApiGate, EmptyState } from "@/components/ui/ApiStates";
import {
  useMarketOverview,
  useMarketOrders,
  useMyTrades,
  createMarketOrder,
} from "@/hooks/use-secondary-market";
import { useApiData } from "@/hooks/use-api-data";
import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { ActiveInvestment, MarketOrder } from "@/lib/api/types";
import { toPersianError } from "@/lib/api/errors";
import {
  MARKET_ORDER_STATUS_FA as STATUS_FA,
  LIQUIDITY_WARNING_COPY,
  SETTLEMENT_ESTIMATE_COPY,
  SELL_LIFECYCLE,
  SELL_LIFECYCLE_NOTE,
} from "@/lib/content/secondary-market";

function OrdersTable({ orders }: { orders: MarketOrder[] }) {
  if (orders.length === 0) return <p className="px-5 py-8 text-center text-[13px] text-muted">سفارشی وجود ندارد.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-right text-[13.5px]">
        <thead>
          <tr className="border-b border-border text-[12.5px] text-muted">
            <th className="px-5 py-3.5 font-medium">پروژه</th>
            <th className="px-3 py-3.5 font-medium">متر باقی‌مانده</th>
            <th className="px-3 py-3.5 font-medium">قیمت هر متر</th>
            <th className="px-5 py-3.5 font-medium">وضعیت</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((o) => (
            <tr key={o.name} className="transition-colors hover:bg-surface-muted">
              <td className="px-5 py-3.5 font-semibold text-foreground">{o.projectName}</td>
              <td className="px-3 py-3.5 tnum">{faNum(o.remainingMeters, 1)} متر</td>
              <td className="px-3 py-3.5 font-semibold tnum">{toman(o.limitPricePerMeter)}</td>
              <td className="px-5 py-3.5 text-muted">{STATUS_FA[o.status] ?? o.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SecondaryMarketView() {
  const overview = useMarketOverview();
  const orders = useMarketOrders({});
  const trades = useMyTrades();
  const lots = useApiData<{ items: ActiveInvestment[] }>(
    () => frappeGet<{ items: ActiveInvestment[] }>(ENDPOINTS.dashboard.activeInvestments),
    [],
  );

  const [side, setSide] = useState<"Sell" | "Buy">("Sell");
  const [lotName, setLotName] = useState("");
  const [project, setProject] = useState("");
  const [meters, setMeters] = useState("");
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [formMsg, setFormMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const myLots = lots.data?.items ?? [];
  const allOrders = orders.data?.items ?? [];
  const sellOrders = allOrders.filter((o) => o.orderType === "Sell");
  const buyOrders = allOrders.filter((o) => o.orderType === "Buy");
  const buyProjects = useMemo(() => {
    const map = new Map<string, string>();
    sellOrders.forEach((o) => map.set(o.project, o.projectName));
    return Array.from(map.entries());
  }, [sellOrders]);

  const est = (Number(meters) || 0) * (Number(price) || 0);

  async function submit() {
    setFormMsg(null);
    setBusy(true);
    try {
      if (side === "Sell") {
        const lot = myLots.find((l) => l.name === lotName);
        if (!lot) throw new Error("یک واحد مالکیت را انتخاب کنید.");
        await createMarketOrder({
          project: lot.project,
          orderType: "Sell",
          meters: Number(meters),
          limitPricePerMeter: Number(price),
          ownershipLot: lot.name,
        });
      } else {
        if (!project) throw new Error("یک پروژه را انتخاب کنید.");
        await createMarketOrder({
          project,
          orderType: "Buy",
          meters: Number(meters),
          limitPricePerMeter: Number(price),
        });
      }
      setFormMsg({ ok: true, text: "سفارش با موفقیت ثبت شد." });
      setMeters("");
      setPrice("");
      orders.refetch();
      overview.refetch();
    } catch (err) {
      setFormMsg({ ok: false, text: toPersianError(err) });
    } finally {
      setBusy(false);
    }
  }

  const gate = ApiGate({ loading: overview.loading, error: overview.error, errorCode: overview.errorCode, onRetry: overview.refetch });
  if (gate) return gate;
  const ov = overview.data!;

  const stats = [
    { l: "سفارش‌های فروش باز", v: faNum(ov.open_sell_orders), icon: <Ruler className="h-5 w-5" strokeWidth={1.7} /> },
    { l: "سفارش‌های خرید باز", v: faNum(ov.open_buy_orders), icon: <ArrowLeftRight className="h-5 w-5" strokeWidth={1.7} /> },
    { l: "کل متر عرضه", v: `${faNum(ov.total_sell_meters, 1)} متر`, icon: <TrendingUp className="h-5 w-5" strokeWidth={1.7} /> },
    { l: "کل متر تقاضا", v: `${faNum(ov.total_buy_meters, 1)} متر`, icon: <Repeat className="h-5 w-5" strokeWidth={1.7} /> },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-surface-soft text-foreground">{s.icon}</div>
            <div className="mt-3 text-[18px] font-extrabold text-foreground tnum">{s.v}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Panel title="سفارش‌های فروش" action={<span className="text-[12px] text-muted">عرضه بازار</span>} bodyClassName="p-0">
            <OrdersTable orders={sellOrders} />
          </Panel>
          <Panel title="سفارش‌های خرید" action={<span className="text-[12px] text-muted">تقاضای بازار</span>} bodyClassName="p-0">
            <OrdersTable orders={buyOrders} />
          </Panel>
          <Panel title="معاملات من" bodyClassName="p-0">
            {trades.loading ? (
              <div className="p-5"><ApiGate loading error={null} loadingRows={2} /></div>
            ) : (trades.data?.items ?? []).length === 0 ? (
              <EmptyState message="هنوز معامله‌ای نداشته‌اید." className="m-5" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-right text-[13.5px]">
                  <thead>
                    <tr className="border-b border-border text-[12.5px] text-muted">
                      <th className="px-5 py-3.5 font-medium">پروژه</th>
                      <th className="px-3 py-3.5 font-medium">متراژ</th>
                      <th className="px-3 py-3.5 font-medium">قیمت هر متر</th>
                      <th className="px-5 py-3.5 font-medium">مبلغ کل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(trades.data?.items ?? []).map((t) => (
                      <tr key={t.name}>
                        <td className="px-5 py-3.5 font-semibold text-foreground">{t.projectName}</td>
                        <td className="px-3 py-3.5 tnum">{faNum(t.meters, 1)} متر</td>
                        <td className="px-3 py-3.5 tnum">{toman(t.pricePerMeter)}</td>
                        <td className="px-5 py-3.5 font-bold tnum">{toman(t.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="ثبت سفارش">
            <div className="flex rounded-full border border-border bg-surface-muted p-1">
              <button onClick={() => setSide("Sell")} className={cn("flex-1 rounded-full py-2 text-[13px]", side === "Sell" ? "bg-foreground font-semibold text-primary-foreground" : "font-medium text-muted")}>فروش متر</button>
              <button onClick={() => setSide("Buy")} className={cn("flex-1 rounded-full py-2 text-[13px]", side === "Buy" ? "bg-foreground font-semibold text-primary-foreground" : "font-medium text-muted")}>خرید متر</button>
            </div>
            <div className="mt-4 space-y-3.5">
              {side === "Sell" ? (
                <div>
                  <label className="label">انتخاب واحد مالکیت</label>
                  <select className="input" value={lotName} onChange={(e) => setLotName(e.target.value)}>
                    <option value="">— انتخاب کنید —</option>
                    {myLots.map((l) => (
                      <option key={l.name} value={l.name}>{l.projectName} ({faNum(l.availableMeters, 1)} متر آزاد)</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="label">انتخاب پروژه</label>
                  <select className="input" value={project} onChange={(e) => setProject(e.target.value)}>
                    <option value="">— انتخاب کنید —</option>
                    {buyProjects.map(([name, label]) => (
                      <option key={name} value={name}>{label}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">متراژ</label>
                  <input className="input tnum" inputMode="decimal" value={meters} onChange={(e) => setMeters(e.target.value)} placeholder="5" />
                </div>
                <div>
                  <label className="label">قیمت هر متر</label>
                  <input className="input tnum" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="37900000" />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-[var(--radius-sm)] bg-surface-soft p-3.5 text-[13px]">
                <span className="text-muted">مبلغ تقریبی سفارش</span>
                <span className="font-bold text-foreground tnum">{toman(est)}</span>
              </div>
              {formMsg && (
                <p className={cn("text-[13px]", formMsg.ok ? "text-success" : "text-danger")}>{formMsg.text}</p>
              )}
              <Button size="lg" className="w-full" onClick={submit} disabled={busy}>
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال ثبت…</> : side === "Sell" ? "ثبت سفارش فروش" : "ثبت سفارش خرید"}
              </Button>
            </div>
          </Panel>

          <div className="rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-foreground" strokeWidth={1.7} />
              <p className="text-[12.5px] leading-6 text-muted">{LIQUIDITY_WARNING_COPY}</p>
            </div>
            <p className="mt-3 border-t border-warning-border/50 pt-3 text-[12px] leading-6 text-muted">
              {SETTLEMENT_ESTIMATE_COPY}
            </p>
          </div>

          {/* Realistic sell lifecycle — sets expectations that selling is not instant */}
          <Panel title="مراحل فروش سهم متری" bodyClassName="p-0">
            <ol className="divide-y divide-border">
              {SELL_LIFECYCLE.map((stage, i) => (
                <li key={stage.key} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-soft text-[12px] font-bold text-foreground tnum">
                    {faNum(i + 1)}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-bold text-foreground">{stage.label}</div>
                    <div className="mt-0.5 text-[12px] leading-6 text-muted">{stage.description}</div>
                  </div>
                </li>
              ))}
            </ol>
            <p className="border-t border-border px-5 py-3 text-[11.5px] leading-6 text-muted">{SELL_LIFECYCLE_NOTE}</p>
          </Panel>
        </div>
      </div>
    </>
  );
}
