"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import type { AdminPermissions } from "@/lib/store/slices/authSlice";
import { useGetUtilityPurchasesQuery } from "@/lib/store/services/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";

const panelClass =
  "rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.12)]";

const labelClass = "text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500";

type PeriodKey = "today" | "week" | "month" | "year" | "all" | "custom";

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "all", label: "All time" },
  { key: "custom", label: "Custom" },
];

const PRODUCT_OPTIONS = ["airtime", "data", "tv", "electricity"];
const STATUS_OPTIONS = ["completed", "pending", "failed"];

function formatPeriodLabel(period: string): string {
  const date = new Date(`${period}T12:00:00`);
  if (Number.isNaN(date.getTime())) return period;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function formatAxisCurrency(amount: number): string {
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `₦${(amount / 1_000).toFixed(0)}K`;
  return `₦${amount.toLocaleString()}`;
}

export default function UtilityPurchasesPage() {
  const { admin } = useAuth();
  const can = (section: keyof AdminPermissions, action: string): boolean => {
    if (admin?.admin_role === "super_admin") return true;
    return (admin?.permissions?.[section] as Record<string, boolean> | undefined)?.[action] === true;
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [productType, setProductType] = useState("");
  const [status, setStatus] = useState("");
  const [period, setPeriod] = useState<PeriodKey>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const queryArgs = useMemo(
    () => ({
      page,
      search: debouncedSearch || undefined,
      product_type: productType || undefined,
      status: status || undefined,
      period: period === "custom" ? undefined : period,
      from: period === "custom" && from ? from : undefined,
      to: period === "custom" && to ? to : undefined,
    }),
    [page, debouncedSearch, productType, status, period, from, to]
  );

  const { data, isLoading, isError } = useGetUtilityPurchasesQuery(queryArgs, {
    skip: !can("finance", "view") || (period === "custom" && (!from || !to)),
  });

  if (!can("finance", "view")) {
    return (
      <div className="dash-page">
        <div className={`${panelClass} p-12 text-center`}>
          <h2 className="font-display text-xl font-semibold text-slate-900">Access Denied</h2>
          <p className="text-sm text-slate-500 mt-2">You don&apos;t have permission to view utility purchases.</p>
        </div>
      </div>
    );
  }

  const snapshots = data?.snapshots;
  const stats = data?.stats;
  const purchases = data?.purchases ?? [];
  const meta = data?.meta;
  const margin =
    stats && stats.volume > 0 ? ((stats.commission / stats.volume) * 100).toFixed(1) : "0.0";

  return (
    <div className="dash-page space-y-6">
      <div>
        <h1 className="font-display text-[1.75rem] md:text-[2rem] font-semibold tracking-tight text-slate-900 leading-none">
          Utility Purchases
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          VTPass reseller commission on airtime, data, TV, and electricity. This profit stays in the VTPass wallet — it is not company-wallet cash.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Today", value: snapshots?.today },
          { label: "This week", value: snapshots?.this_week },
          { label: "This month", value: snapshots?.this_month },
          { label: "This year", value: snapshots?.this_year },
        ].map((card) => (
          <div key={card.label} className={`${panelClass} px-5 py-4`}>
            <p className={labelClass}>{card.label}</p>
            <p className="mt-3 text-[1.625rem] font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
              {isLoading || !card.value ? "—" : formatCurrency(card.value.commission)}
            </p>
            <p className="text-xs text-slate-500 mt-2.5">
              {card.value
                ? `${formatCurrency(card.value.volume)} volume · ${card.value.purchase_count.toLocaleString()} purchases`
                : "Commission earned"}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div
          className="inline-flex flex-wrap gap-1 p-1 rounded-2xl border border-slate-200/90 bg-slate-100/70 w-fit"
          role="group"
          aria-label="Period"
        >
          {PERIODS.map((item) => {
            const active = period === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setPeriod(item.key);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold tracking-tight transition-all duration-150 ${
                  active
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {period === "custom" ? (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className={labelClass}>From</label>
              <input
                type="date"
                className="input rounded-xl border-slate-200 mt-1.5"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <label className={labelClass}>To</label>
              <input
                type="date"
                className="input rounded-xl border-slate-200 mt-1.5"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Selected volume", value: stats ? formatCurrency(stats.volume) : "—", sub: "Customer debit amount" },
          { label: "Selected profit", value: stats ? formatCurrency(stats.commission) : "—", sub: "VTPass commission" },
          { label: "Purchases", value: stats ? stats.purchase_count.toLocaleString() : "—", sub: "Completed in this period" },
          { label: "Effective margin", value: stats ? `${margin}%` : "—", sub: "Profit ÷ volume" },
        ].map((card) => (
          <div key={card.label} className={`${panelClass} px-4 py-3`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{card.label}</p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
              {isLoading ? <span className="inline-block h-5 w-16 rounded bg-slate-100 animate-pulse" /> : card.value}
            </p>
            <p className="text-[11px] text-slate-500 mt-1.5">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className={`${panelClass} p-5`}>
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-slate-900 mb-1">Purchase trend</h2>
        <p className="text-xs text-slate-500 mb-4">Volume from completed buys. Commission appears once VTPass settlement is stored on a purchase.</p>
        {isLoading ? (
          <div className="h-56 rounded-xl bg-slate-100 animate-pulse" />
        ) : (data?.trend?.length ?? 0) === 0 ? (
          <p className="text-sm text-slate-500 py-16 text-center">No completed purchases in this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={data?.trend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="utilityVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="period" tickFormatter={formatPeriodLabel} tick={{ fontSize: 11 }} />
              <YAxis
                yAxisId="volume"
                tickFormatter={formatAxisCurrency}
                tick={{ fontSize: 11 }}
                width={56}
              />
              <YAxis
                yAxisId="commission"
                orientation="right"
                tickFormatter={formatAxisCurrency}
                tick={{ fontSize: 11 }}
                width={56}
              />
              <Tooltip
                labelFormatter={(label) => formatPeriodLabel(String(label))}
                formatter={(value: number | undefined, name) => [
                  value != null ? formatCurrency(value) : "",
                  name === "commission" ? "Commission" : "Volume",
                ]}
              />
              <Legend
                formatter={(value) => (value === "commission" ? "Commission" : "Volume")}
                wrapperStyle={{ fontSize: 12 }}
              />
              <Area
                yAxisId="volume"
                type="monotone"
                dataKey="volume"
                name="volume"
                stroke="#6366f1"
                fill="url(#utilityVolumeGrad)"
                strokeWidth={2}
              />
              <Line
                yAxisId="commission"
                type="monotone"
                dataKey="commission"
                name="commission"
                stroke="#059669"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className={`${panelClass} overflow-hidden`}>
        <div className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-4 gap-3 border-b border-slate-100">
          <div className="md:col-span-2">
            <label className={labelClass}>Search</label>
            <input
              type="text"
              placeholder="Request ID, phone, email, reference…"
              className="input rounded-xl border-slate-200 mt-1.5"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label className={labelClass}>Product</label>
            <select
              className="input rounded-xl border-slate-200 mt-1.5"
              value={productType}
              onChange={(e) => {
                setProductType(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              {PRODUCT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select
              className="input rounded-xl border-slate-200 mt-1.5"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isError ? (
          <p className="p-8 text-center text-sm text-red-600">Failed to load utility purchases.</p>
        ) : isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading…</p>
        ) : purchases.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No purchases in this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Date</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Customer</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Product</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Amount</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">VTPass charged</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Profit</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Request ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{formatDateTime(row.created_at)}</td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {row.account ? (
                        <Link href={`/dashboard/accounts/${row.account.id}`} className="text-indigo-600 hover:text-indigo-800">
                          {row.account.name || row.account.email}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 capitalize text-slate-700">
                      {row.product_type || "—"}
                      {row.provider ? <span className="block text-xs text-slate-400">{row.provider}</span> : null}
                    </td>
                    <td className="px-5 py-3.5 font-semibold tabular-nums text-slate-900">{formatCurrency(row.amount)}</td>
                    <td className="px-5 py-3.5 tabular-nums text-slate-700">
                      {row.vtpass_total_amount == null ? "—" : formatCurrency(row.vtpass_total_amount)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold tabular-nums text-emerald-700">
                      {formatCurrency(row.shettar_commission)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          row.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : row.status === "pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/dashboard/octopus/transactions/${row.id}`}
                        className="font-mono text-xs text-indigo-600 hover:text-indigo-800"
                      >
                        {row.vtpass_request_id || row.reference_code}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta ? (
        <Pagination
          currentPage={meta.current_page}
          totalPages={meta.total_pages}
          totalCount={meta.total_count}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
