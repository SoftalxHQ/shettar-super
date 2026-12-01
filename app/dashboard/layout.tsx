"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import type { Admin, AdminPermissions } from "@/lib/store/slices/authSlice";
import SupportTicketsCableListener from "@/components/support/SupportTicketsCableListener";
import SupportUnreadBadge from "@/components/support/SupportUnreadBadge";
import NotificationSoundToggle from "@/components/support/NotificationSoundToggle";
import { AuthBrandMark } from "@/components/auth/auth-brand-mark";
import { cn } from "@/lib/utils";

type NavItem = {
  id: string;
  label: string;
  icon: string;
  href: string;
  section: keyof AdminPermissions | null;
  permission?: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main",
    items: [
      { id: "overview", label: "Overview", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6", href: "/dashboard", section: null },
      { id: "octopus", label: "Octopus Search", icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z", href: "/dashboard/octopus", section: "octopus_search" },
      { id: "analytics", label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z", href: "/dashboard/analytics", section: "analytics" },
    ],
  },
  {
    title: "Management",
    items: [
      { id: "businesses", label: "Businesses", icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4", href: "/dashboard/businesses", section: "businesses" },
      { id: "accounts", label: "Customers", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z", href: "/dashboard/accounts", section: "accounts" },
      { id: "broadcast", label: "Push Notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9", href: "/dashboard/notifications/broadcast", section: "accounts", permission: "notify" },
      { id: "newsletters", label: "Email Newsletters", icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z", href: "/dashboard/notifications/newsletter", section: "newsletters" },
      { id: "campaigns", label: "Email Campaigns", icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z", href: "/dashboard/notifications/campaigns", section: "newsletters" },
      { id: "marketers", label: "Marketers", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z", href: "/dashboard/marketers", section: "marketers" },
      { id: "promos", label: "Promos", icon: "M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7", href: "/dashboard/promos", section: "promos" },
      { id: "ad-campaigns", label: "Ad Campaigns", icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z", href: "/dashboard/ad-campaigns", section: "businesses" },
      { id: "staff", label: "Staff", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z", href: "/dashboard/staff", section: "staff" },
    ],
  },
  {
    title: "Finance",
    items: [
      { id: "payouts", label: "Payouts", icon: "M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z", href: "/dashboard/payouts", section: "finance" },
      { id: "transactions", label: "Transactions", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4", href: "/dashboard/finance/transactions", section: "finance" },
      { id: "paystack-fees", label: "Paystack Fees", icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z", href: "/dashboard/finance/paystack-fees", section: "finance" },
      { id: "utility-purchases", label: "Utility Purchases", icon: "M13 10V3L4 14h7v7l9-11h-7z", href: "/dashboard/finance/utility-purchases", section: "finance" },
      { id: "crypto-rates", label: "Crypto Rates", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z", href: "/dashboard/finance/crypto-rates", section: "finance" },
      { id: "company-accounts", label: "Company Accounts", icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z", href: "/dashboard/finance/company-accounts", section: "finance", permission: "manage_company_accounts" },
      { id: "withdraw-revenue", label: "Withdraw Revenue", icon: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8", href: "/dashboard/finance/withdraw-revenue", section: "finance", permission: "manage_company_accounts" },
    ],
  },
  {
    title: "System",
    items: [
      { id: "support", label: "Support", icon: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z", href: "/dashboard/support", section: "support_tickets" },
      { id: "configurations", label: "Configuration", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z", href: "/dashboard/configurations", section: "configurations" },
      { id: "activity", label: "Activity Log", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01", href: "/dashboard/activity", section: "activities" },
      { id: "system-jobs", label: "System Jobs", icon: "M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18", href: "/dashboard/system-jobs", section: "system_jobs" },
      { id: "desktop-releases", label: "Desktop Releases", icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4", href: "/dashboard/desktop-releases", section: "desktop_releases" },
    ],
  },
];

function filterNavItems(items: NavItem[], admin: Admin | null): NavItem[] {
  return items.filter((item) => {
    if (admin?.admin_role === "super_admin" || !admin?.admin_role) return true;
    if (item.section === "staff") return false;
    if (item.section === null) return true;
    if (item.permission) {
      const sectionPerms = admin?.permissions?.[item.section] as Record<string, boolean> | undefined;
      return sectionPerms?.[item.permission] === true;
    }
    return admin?.permissions?.[item.section]?.view === true;
  });
}

function SidebarContent({
  admin,
  pathname,
  onLogout,
}: {
  admin: Admin;
  pathname: string;
  onLogout: () => void;
}) {
  const isActive = (path: string) => {
    if (path === "/dashboard") return pathname === path;
    return pathname.startsWith(path);
  };

  const roleLabel =
    admin.admin_role === "super_admin"
      ? "Super Admin"
      : admin.admin_role === "admin_staff"
        ? "Admin Staff"
        : "Administrator";

  const initials =
    admin.name?.[0]?.toUpperCase() ||
    admin.first_name?.[0]?.toUpperCase() ||
    admin.email?.[0]?.toUpperCase() ||
    "A";

  return (
    <>
      <div className="px-5 pt-6 pb-5 shrink-0 border-b border-white/[0.06]">
        <AuthBrandMark variant="compact" href="/dashboard" />
        <p className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
          Platform control
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
        {NAV_GROUPS.map((group) => {
          const visibleItems = filterNavItems(group.items, admin);
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <h3 className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {group.title}
              </h3>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cn(
                        "relative w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-150 group",
                        active
                          ? "bg-indigo-500/15 text-white"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
                      )}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-indigo-400"
                          aria-hidden
                        />
                      )}
                      <svg
                        className={cn(
                          "w-[18px] h-[18px] shrink-0 transition-colors",
                          active ? "text-indigo-300" : "text-slate-500 group-hover:text-slate-300",
                        )}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={item.icon} />
                      </svg>
                      <span className="font-medium text-[13px] tracking-tight">{item.label}</span>
                      {item.id === "support" && <SupportUnreadBadge />}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 mt-auto border-t border-white/[0.06] shrink-0">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5">
          <div className="flex items-center gap-2.5 px-0.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/90 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-slate-100 truncate tracking-tight">
                {admin.name || "Platform Admin"}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500 mt-0.5 truncate">
                {roleLabel}
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-300 transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="font-semibold text-[12px] tracking-tight">Sign out</span>
          </button>
        </div>
      </div>
    </>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { admin, logout, isLoading } = useAuth();

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  }

  const roleLabel = admin?.admin_role === "super_admin" ? "Super Admin"
    : admin?.admin_role === "admin_staff" ? "Admin Staff"
    : "Administrator";

  if (isLoading || !admin) {
    return (
      <div className="dash-shell min-h-screen flex items-center justify-center bg-[#F7F8FB]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-shell flex min-h-screen bg-[#F7F8FB] text-slate-800 antialiased">
      <SupportTicketsCableListener />

      <aside className="w-[15.5rem] bg-[#0B0F19] hidden md:flex flex-col sticky top-0 h-screen shrink-0">
        <SidebarContent admin={admin} pathname={pathname} onLogout={logout} />
      </aside>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 w-72 bg-[#0B0F19] z-50 transform transition-transform duration-300 ease-in-out md:hidden flex flex-col",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <SidebarContent admin={admin} pathname={pathname} onLogout={logout} />
      </aside>

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 h-14 shrink-0">
          <div className="flex items-center justify-between px-4 md:px-7 h-full">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 hover:bg-slate-100 rounded-lg md:hidden transition-colors"
                aria-label="Open menu"
              >
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <p className="hidden sm:block text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
                Admin console
              </p>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2">
              <NotificationSoundToggle />
              <button
                className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full" />
              </button>

              <div className="relative pl-2 md:pl-3 ml-0.5 border-l border-slate-200">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2.5 hover:bg-slate-50 rounded-lg p-1.5 pr-2 transition-colors"
                >
                  <div className="text-right hidden lg:block">
                    <p className="text-sm font-semibold tracking-tight truncate max-w-[140px] text-slate-800">
                      {admin?.name || "Platform Admin"}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-[0.12em] font-medium">
                      {roleLabel}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    {admin?.name?.[0] || admin?.email?.[0]?.toUpperCase() || "A"}
                  </div>
                  <svg
                    className={cn(
                      "w-3.5 h-3.5 text-slate-400 transition-transform duration-200 hidden sm:block",
                      isDropdownOpen && "rotate-180",
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)] border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="px-3.5 py-3 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900 tracking-tight">{admin?.name || "Platform Admin"}</p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{admin?.email}</p>
                        <div className="mt-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 uppercase tracking-[0.12em]">
                          {roleLabel}
                        </div>
                      </div>

                      <div className="p-1">
                        <Link
                          href="/dashboard/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span className="font-medium">Account Settings</span>
                        </Link>

                        {(admin?.admin_role === "super_admin" || !admin?.admin_role || admin?.permissions?.configurations?.view === true) && (
                          <Link
                            href="/dashboard/configurations"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="font-medium">System Configuration</span>
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-slate-100 p-1">
                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span className="font-medium">Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-[#F7F8FB]">
          {children}
        </main>
      </div>
    </div>
  );
}
