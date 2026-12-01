import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout as logoutAction } from "../slices/authSlice";
import type { Admin } from "../slices/authSlice";
import type { AdminStaff } from "../../admin-staff-types";
import { logout as storageLogout } from "../../storage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

interface LoginRequest {
  admin: {
    email: string;
    password: string;
  };
}

interface LoginResponse {
  status?: {
    code: number;
    message: string;
  };
  data?: Admin;
  token: string;
  // Present when the backend requires a second factor before issuing a token.
  requires_2fa?: boolean;
  stage?: "enroll" | "verify";
  challenge_token?: string;
  otp_secret?: string;
  otp_provisioning_uri?: string;
  qr_svg?: string;
  message?: string;
}

interface VerifyTwoFactorRequest {
  challenge_token: string;
  code: string;
  recovery?: boolean;
}

interface VerifyTwoFactorResponse {
  status?: {
    code: number;
    message: string;
  };
  data: Admin;
  token: string;
  backup_codes?: string[];
  message?: string;
}

interface BackupCodesResponse {
  status?: { code: number; message: string };
  backup_codes: string[];
}

export interface Marketer {
  id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  referrer_code: string;
  status: string;
  account_type?: "individual" | "agency" | "agency_member";
  agency_name?: string | null;
  agency_id?: number | null;
  agency?: { id: number; name: string } | null;
  agency_summary?: Record<string, unknown> | null;
  agency_members?: AgencyMemberStats[] | null;
  balance?: number;
  commission_balance?: number;
  businesses_referred?: number;
  commission_rate?: number | null;
  use_custom_commission_tiers?: boolean;
  custom_commission_tiers?: { min_rooms: number; max_rooms: number | null; amount: number }[];
  default_commission_tiers?: { min_rooms: number; max_rooms: number | null; amount: number }[];
  bank_name?: string | null;
  account_name?: string | null;
  account_number?: string | null;
  bank_code?: string | null;
  bank_verified?: boolean;
  created_at: string;
}

export interface AgencyMemberStats {
  id: number;
  full_name: string;
  email: string;
  referrer_code: string;
  status: string;
  total_referrals: number;
  verified_businesses: number;
  referral_commission_earned: number;
  balance: number;
  commission_balance: number;
}

export interface MarketerPerformance {
  total_referrals: number;
  total_revenue: number;
  commission_earned: number;
  paid_commission: number;
  unpaid_commission: number;
}

export interface MarketerTransaction {
  id: number;
  reference_code: string | null;
  transaction_type: string;
  amount: number;
  description: string | null;
  status: string;
  payment_method: string | null;
  created_at: string;
}

export interface CreateMarketerPayload {
  full_name: string;
  email: string;
  phone_number?: string;
  account_type?: "individual" | "agency";
  agency_name?: string;
}

export interface PromoCode {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  usage_limit: number | null;
  usage_count: number;
  per_customer_limit: number | null;
  valid_from: string | null;
  valid_to: string | null;
  status: string;
  created_at: string;
}

export interface DesktopRelease {
  id: number;
  version: string;
  channel: "staging" | "production" | string;
  notes: string | null;
  active: boolean;
  published_at: string | null;
  windows_installer_url?: string | null;
  macos_x64_installer_url?: string | null;
  macos_arm_installer_url?: string | null;
  linux_installer_url?: string | null;
  linux_deb_installer_url?: string | null;
  android_apk_url?: string | null;
  android_aab_url?: string | null;
  android_store_url?: string | null;
  ios_store_url?: string | null;
  windows_updater_url?: string | null;
  macos_x64_updater_url?: string | null;
  macos_arm_updater_url?: string | null;
  linux_updater_url?: string | null;
  latest?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Newsletter {
  id: number;
  subject: string;
  preview_text: string | null;
  html_body?: string;
  audience: "customers" | "businesses" | "promotional";
  target_type: "all" | "segment" | "single";
  target_value: string | null;
  status: "draft" | "queued" | "sending" | "sent" | "failed";
  sent_count: number;
  failed_count: number;
  metadata: Record<string, unknown>;
  recipient_estimate: number;
  editable?: boolean;
  resendable?: boolean;
  retryable?: boolean;
  deletable?: boolean;
  cta_url?: string | null;
  cta_label?: string | null;
  include_header?: boolean;
  admin?: { id: number; name?: string; email?: string };
  created_at: string;
  updated_at: string;
}

export interface PromotionalContact {
  id: number;
  email: string;
  name: string | null;
  source: "manual" | "csv" | "scraper";
  achieved_at: string | null;
  achieved: boolean;
  created_at: string;
}

export interface PromotionalScrapeResult {
  id: number;
  email: string;
  source_url: string | null;
  valid: boolean;
  validation_detail: string | null;
}

export interface PromotionalScrape {
  id: number;
  line_of_business: string;
  country: string;
  state: string | null;
  city: string | null;
  status: "queued" | "running" | "completed" | "failed" | "stopped";
  time_limit_seconds: number | null;
  started_at: string | null;
  stop_requested_at: string | null;
  error_message: string | null;
  created_at: string;
  results?: PromotionalScrapeResult[];
}

export interface NewsletterPayload {
  subject: string;
  preview_text?: string;
  html_body: string;
  audience: "customers" | "businesses" | "promotional";
  target_type: "all" | "segment" | "single";
  target_value?: string;
  include_header?: boolean;
  metadata?: { cta_url?: string; cta_label?: string; include_header?: boolean };
}

export interface PushNotificationSuggestion {
  title: string;
  message: string;
}

export interface PushDevicePlatformStats {
  total: number;
  ios: number;
  android: number;
  web: number;
}

export interface PushDeviceStats {
  active: {
    total: number;
    account: PushDevicePlatformStats;
    guest: PushDevicePlatformStats;
    web: number;
  };
  disabled: {
    total: number;
  };
}

export interface AdminPushDevice {
  id: number;
  kind: "account" | "guest";
  platform: "ios" | "android" | "web";
  status: "active" | "disabled";
  token_preview: string;
  guest_id: string | null;
  device_id: string | null;
  account: {
    id: number;
    email: string;
    first_name: string | null;
    last_name: string | null;
  } | null;
  last_seen_at: string | null;
  disabled_at: string | null;
  created_at: string;
}

export interface Account {
  id: number;
  account_unique_id: string;
  first_name: string;
  last_name: string;
  other_name: string | null;
  email: string;
  phone_number: string | null;
  gender: string | null;
  date_of_birth: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  suspended: boolean;
  wallet_balance: number;
  sign_in_count: number;
  last_sign_in_at: string | null;
  created_at: string;
  total_bookings: number;
  status: "active" | "pending" | "suspended";
  avatar_url?: string | null;
  avatar_full_url?: string | null;
}

export interface AccountDetail extends Account {
  address: string | null;
  zip_code: string | null;
  emer_first_name: string | null;
  emer_last_name: string | null;
  emer_phone_number: string | null;
  paystack_customer_code: string | null;
  dva_account_number: string | null;
  dva_bank_name: string | null;
  dva_account_name: string | null;
  dva_bank_code: string | null;
}

export interface AccountsMeta {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
}

export interface GetAccountsParams {
  page?: number;
  search?: string;
  status?: string;
}

interface GetAccountsResponse {
  accounts: Account[];
  meta: AccountsMeta;
}

interface GetAccountResponse {
  account: AccountDetail;
}

interface AccountActionResponse {
  message: string;
  account: AccountDetail;
}

export interface AccountReservation {
  id: number;
  booking_id: string;
  business_name: string | null;
  room_type: string | null;
  room_number: string | null;
  start_date: string;
  end_date: string;
  guests: number;
  total_amount: number;
  payment_method: string;
  status: string;
  cancelled: boolean;
  created_at: string;
}

export interface AccountTransaction {
  id: number;
  amount: number;
  transaction_type: string;
  status: string;
  description: string | null;
  payment_method: string | null;
  created_at: string;
}

export interface DashboardStats {
  total_businesses: number;
  active_businesses: number;
  pending_businesses: number;
  total_accounts: number;
  active_accounts: number;
  open_tickets: number;
  total_revenue: number;
  pending_payouts: number;
  paystack_deposit_fees: number;
  paystack_payout_fees: number;
  paystack_shettar_fees: number;
}

export interface DashboardSummary {
  stats: DashboardStats;
  recent_businesses: {
    id: number;
    business_unique_id: string;
    name: string;
    city: string;
    state: string;
    verification_status: string;
    suspended: boolean;
    created_at: string;
  }[];
  recent_tickets: {
    id: number;
    ticket_id: string;
    subject: string;
    priority: string;
    status: string;
    created_at: string;
    user: { name: string; email: string } | null;
    business: { name: string } | null;
  }[];
}

// (PaginatedResponse removed — unused)

// ── Business types ────────────────────────────────────────────────────────────

export interface Business {
  id: number;
  business_unique_id: string;
  name: string;
  category: string | null;
  city: string;
  state: string;
  suspended: boolean;
  verification_status: "pending" | "approved" | "rejected";
  withdrawable_balance: number;
  pending_balance: number;
  rooms_count: number;
  reservations_count: number;
  created_at: string;
  owner_name: string | null;
  owner_email: string | null;
  commission_rate?: number | null;
  is_featured?: boolean;
  logo_url?: string | null;
  can_process_sales?: boolean;
  sales_blocked_reason?: "suspended" | "unverified_grace_elapsed" | null;
  unverified_sales_block_at?: string | null;
  partner_agreement_signed?: boolean;
  partner_agreement_signed_at?: string | null;
}

export interface WalkInSubscription {
  status: "trialing" | "active" | "expired";
  walk_in_open: boolean;
  plan: "quarterly" | "biannual" | "annual" | null;
  trial_ends_at: string;
  current_period_ends_at: string | null;
  access_until: string | null;
  auto_renew: boolean;
}

export interface PartnerAgreementDocument {
  key: string;
  title: string;
  url: string;
}

export interface PartnerAgreementAdmin {
  version: string;
  signed_at: string | null;
  signed_by_name: string | null;
  signed_by_role: string | null;
  signed: boolean;
  needs_signer_details?: boolean;
  source?: "portal" | "offline" | null;
  recorded_by_admin_id?: number | null;
  recorded_by_admin_name?: string | null;
  signed_copy_url?: string | null;
  signed_copy_filename?: string | null;
  documents?: PartnerAgreementDocument[];
  commission_rate?: number;
  commission_rate_custom?: boolean;
  commission_collection_mode?: "on_withdrawal" | "on_booking" | null;
  maximum_withdrawal_commission?: number;
  primary_contact_name?: string | null;
  primary_contact_title?: string | null;
  primary_contact_email?: string | null;
  primary_contact_phone?: string | null;
}

export interface BankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  bank_code: string | null;
  currency: string;
  is_active: boolean;
  rejected: boolean;
  recipient_code: string | null;
  rejection_reason: string | null;
  rejected_at: string | null;
  status: string;
  ban_reason: string | null;
  banned_at: string | null;
}

export interface BusinessAdmin {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  is_admin: boolean;
  is_primary?: boolean;
}

/** @deprecated Use BusinessAdmin */
export type BusinessOwner = BusinessAdmin;

export interface BusinessMember {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  title: string | null;
  role: string | null;
  is_admin: boolean;
  /** @deprecated Use is_admin */
  is_owner?: boolean;
  status: string;
  created_at: string;
}

export interface RoomType {
  id: number;
  name: string;
  price: number;
  rooms_count: number;
  images_url?: string[];
  images_thumb_url?: string[];
  rooms: { id: number; number: number; status: string }[];
}

export interface BusinessDetail extends Business {
  description: string | null;
  address: string;
  zip_code: string | null;
  latitude: number | null;
  longitude: number | null;
  check_in: string;
  check_out: string;
  star_rating: number | null;
  slug: string;
  verification_notes: string | null;
  verified_at: string | null;
  verified_by_admin_id: number | null;
  verified_by_admin_name: string | null;
  total_revenue: number;
  refund_balance: number;
  cash_balance: number;
  pos_balance: number;
  onsite_payment_balance: number;
  amenities: Record<string, boolean>;
  images_url?: string[];
  images_thumb_url?: string[];
  room_types: RoomType[];
  admins: BusinessAdmin[];
  /** @deprecated Use admins */
  owners?: BusinessAdmin[];
  members: BusinessMember[];
  bank_accounts: BankAccount[];
  commission_rate: number | null;
  cancellation_fee_percentage: number | null;
  is_featured: boolean;
  partner_agreement?: PartnerAgreementAdmin;
  walk_in_subscription?: WalkInSubscription | null;
}

export interface BusinessReservation {
  id: number;
  booking_id: string;
  first_name: string | null;
  last_name: string | null;
  room_type: string | null;
  room_number: number | null;
  start_date: string;
  end_date: string;
  guests: number;
  total_amount: number;
  payment_method: string;
  cancelled: boolean;
  /** Date-window status from API: upcoming | active | past | cancelled */
  status: string;
  checked_in_at: string | null;
  checked_out_at: string | null;
  occupied: boolean;
  processed: boolean;
  created_at: string;
}

export interface BusinessTransaction {
  id: number;
  amount: number;
  transaction_type: string;
  status: string;
  description: string | null;
  payment_method: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface BusinessReviewComment {
  id: number;
  body: string;
  author_name: string | null;
  author_role: string | null;
  created_at: string;
  parent_id?: number | null;
  replies?: BusinessReviewComment[];
}

export interface BusinessReview {
  id: number;
  rating: number;
  content: string | null;
  reviewer_name: string | null;
  verified: boolean;
  created_at: string;
  date: string;
  admin_reply: string | null;
  admin_reply_by: string | null;
  admin_replied_at: string | null;
  comments: BusinessReviewComment[];
  account?: {
    id: number;
    first_name: string | null;
    last_name: string | null;
    display_name: string | null;
  } | null;
}

export interface GetBusinessReviewsResponse {
  reviews: BusinessReview[];
  meta: AccountsMeta;
  summary: { total: number; average_rating: number | null };
}

export interface GetBusinessesParams {
  page?: number;
  search?: string;
  status?: string;
  verification?: string;
  category_id?: number;
}

interface GetBusinessesResponse {
  businesses: Business[];
  meta: AccountsMeta;
}

interface GetBusinessResponse {
  business: BusinessDetail;
}

interface BusinessActionResponse {
  message: string;
  business: BusinessDetail;
}

interface VerifyBusinessParams {
  id: number | string;
  status: "approved" | "rejected";
  notes?: string;
  reason?: string;
}

interface VerifyBankAccountParams {
  businessId: number | string;
  id: number | string;
}

interface VerifyBankAccountResponse {
  message: string;
  bank_account: BankAccount;
}

export interface BusinessAnalyticsMonth {
  month: string;
  revenue: number;
  bookings: number;
  cancelled: number;
}

export interface BusinessAnalytics {
  monthly_data: BusinessAnalyticsMonth[];
  payment_breakdown: { name: string; value: number }[];
  room_availability: { name: string; available: number; occupied: number }[];
  total_revenue: number;
  total_bookings: number;
  cancelled_bookings: number;
  avg_booking_value: number;
}

// ── Support Ticket Types ────────────────────────────────────────────────────────

export interface SupportTicket {
  id: number;
  ticket_id: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  category?: string;
  created_at: string;
  unread?: boolean;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  business?: {
    id: number;
    name: string;
    business_unique_id?: string;
  };
  assigned_to?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface SupportMessage {
  id: number;
  body: string;
  created_at: string;
  sender_type: string;
  sender_id: number;
  sender?: {
    id: number;
    first_name?: string;
    last_name?: string;
    name?: string;
    email?: string;
  };
}

export interface GetSupportTicketsParams {
  page?: number;
  status?: string;
  priority?: string;
  category?: string;
  business_id?: number | string;
  search?: string;
}

export interface SupportTicketStats {
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
  high_priority: number;
  unread: number;
}

export interface AssignableAdmin {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  title: string | null;
}

interface GetSupportTicketsResponse {
  tickets: SupportTicket[];
  meta: AccountsMeta;
}

interface GetSupportTicketResponse {
  ticket: SupportTicket;
  messages: SupportMessage[];
}

// ── Admin Staff Types ───────────────────────────────────────────────────────

export interface GetAdminStaffParams {
  page?: number;
  search?: string;
  role?: string;
}

interface GetAdminStaffResponse {
  staff: AdminStaff[];
  meta: AccountsMeta;
}

interface GetAdminStaffMemberResponse {
  staff: AdminStaff;
}

interface InviteAdminStaffRequest {
  admin: {
    first_name: string;
    last_name: string;
    email: string;
    admin_role: "super_admin" | "admin_staff";
    title?: string;
    permissions?: Record<string, Record<string, boolean>>;
  };
}

interface UpdateAdminStaffRequest {
  id: number | string;
  admin: {
    admin_role?: "super_admin" | "admin_staff";
    title?: string | null;
    permissions?: Record<string, Record<string, boolean>>;
  };
}

export interface AdminActivityItem {
  id: number;
  action_type: string;
  description: string;
  metadata: Record<string, unknown>;
  occurred_at: string;
  actor: {
    id: number;
    name: string;
    email: string;
  } | null;
  subject: {
    id: number;
    name: string;
    email: string;
  } | null;
  color: string;
}

interface GetAdminActivitiesResponse {
  activities: AdminActivityItem[];
  pagination: { count: number; last: number; page: number };
}

interface GetAdminActivitiesParams {
  page?: number;
  action_type?: string;
  date_from?: string;
  date_to?: string;
}

// ── System Job Types ────────────────────────────────────────────────────────

export interface SystemJob {
  id: number;
  queue_name: string;
  class_name: string;
  arguments: string | null;
  priority: number;
  active_job_id: string | null;
  scheduled_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
  status: "pending" | "running" | "scheduled" | "failed" | "completed" | "unknown";
  error?: string | Record<string, unknown> | null;
  concurrency_key?: string | null;
}

export interface SystemJobStats {
  total: number;
  pending: number;
  running: number;
  scheduled: number;
  failed: number;
  completed: number;
}

export interface Payout {
  id: number;
  business_id: number;
  business_name: string | null;
  business_unique_id: string | null;
  amount: number;
  net_amount: number;
  commission_amount: number;
  status: "pending" | "completed" | "failed";
  description: string | null;
  bank_name: string | null;
  account_number: string | null;
  transfer_code: string | null;
  user_name: string | null;
  rejection_reason: string | null;
  rejected_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsKpi {
  value: number;
  change: number | null;
}

export interface AnalyticsSummary {
  kpis: {
    total_revenue: AnalyticsKpi;
    total_bookings: AnalyticsKpi;
    active_businesses: AnalyticsKpi;
    total_accounts: AnalyticsKpi;
  };
  revenue_trend: { month: string; revenue: number }[];
  booking_sources: { source: string; count: number }[];
  payment_methods: { method: string; count: number }[];
  top_businesses: { id: number; name: string; city: string; state: string; total_revenue: number }[];
  geographic_distribution: { state: string; bookings: number; revenue: number }[];
  demographics: { group: string; count: number }[];
  booking_trends: { month: string; bookings: number; cancellations: number }[];
  platform_health: {
    active_accounts: number;
    verified_accounts: number;
    suspended_accounts: number;
    pending_businesses: number;
  };
}

export interface GetAnalyticsSummaryParams {
  start_date?: string; // YYYY-MM-DD
  end_date?: string;   // YYYY-MM-DD
}

export interface CancellationFee {
  id: number;
  amount: number;
  description: string | null;
  business_name: string | null;
  booking_id: string | null;
  total_booking: number;
  fee_rate: number;
  created_at: string;
}

export interface AdWalletTransaction {
  id: number;
  amount: number;
  direction: "credit" | "debit";
  source: string;
  reference_code: string;
  paystack_reference: string | null;
  ad_campaign_id: number | null;
  campaign_name: string | null;
  business: {
    id: number;
    name: string;
    business_unique_id: string;
  } | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdWalletTransactionsStats {
  platform_profit: number;
  impression_revenue: number;
  click_revenue: number;
  this_month_profit: number;
  total_funded: number;
  outstanding_ads_balance: number;
  profit_transaction_count: number;
  funded_transaction_count: number;
}

export interface GetAdWalletTransactionsParams {
  page?: number;
  direction?: "credit" | "debit";
  source?: string;
  business_id?: number | string;
  campaign_id?: number | string;
  from?: string;
  to?: string;
  search?: string;
  profit_only?: boolean;
}

export interface PayoutStats {
  total: number;
  total_amount: number;
  completed: number;
  completed_amount: number;
  failed: number;
  failed_amount: number;
  pending: number;
  pending_amount: number;
}

export interface CompanyBankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  bank_code: string | null;
  currency: string;
  recipient_code: string | null;
  is_active: boolean;
  created_at: string;
}

export interface PaystackBank {
  id: number;
  name: string;
  code: string;
  currency: string;
}

export interface OctopusSearchHit {
  id: number;
  entity_type: string;
  entity_id: number;
  category: string;
  public_id: string | null;
  title: string;
  subtitle: string | null;
  status: string | null;
  account_id: number | null;
  occurred_at: string;
  metadata: Record<string, unknown>;
  href: string;
}

export interface OctopusSearchResponse {
  query: string;
  took_ms: number;
  total_count: number;
  counts_by_category: Record<string, number>;
  primary_account_id: number | null;
  hits: OctopusSearchHit[];
  groups: Record<string, OctopusSearchHit[]>;
  meta: AccountsMeta;
}

export interface OctopusSearchParams {
  q: string;
  page?: number;
  per_page?: number;
  types?: string[];
}

export interface OctopusSearchProfile {
  identity: {
    account_id: number;
    member_id: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    wallet_balance: number;
    created_at: string;
    last_sign_in_at: string | null;
    href: string;
  };
  bookings: {
    total: number;
    completed: number;
    cancelled: number;
    upcoming: number;
    last_booking_at: string | null;
    href: string;
  };
  financial: {
    total_transactions: number;
    total_spend: number;
    refunds: number;
    failed_payments: number;
    href: string;
  };
  activity: {
    account_created_at: string;
    last_login_at: string | null;
    sign_in_count: number;
    recent: OctopusSearchHit[];
  };
}

export interface OctopusAiReport {
  executive_summary: string;
  customer_profile: string;
  booking_analysis: string;
  financial_analysis: string;
  risk_assessment: string;
  recommendations: string[];
  links: {
    label: string;
    href_hint: string;
    account_id?: number | null;
    business_id?: number | null;
    entity_id?: number | null;
  }[];
}

export interface ActivityAiAbnormality {
  severity: "low" | "medium" | "high" | "critical" | string;
  title: string;
  detail: string;
  occurred_at: string | null;
  action_types: string[];
}

export interface ActivityAiReport {
  query?: string | null;
  focused_answer?: string;
  executive_summary: string;
  timeline_analysis: string;
  abnormalities: ActivityAiAbnormality[];
  actor_patterns: string;
  risk_assessment: string;
  recommendations: string[];
}

export interface AdminReservationDetail {
  id: number;
  booking_id: string | null;
  status: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  start_date: string | null;
  end_date: string | null;
  guests: number | null;
  total_amount: number | null;
  customer_paid_amount: number | null;
  payment_method: string | null;
  booking_source: string | null;
  cancelled: boolean;
  cancellation_reason: string | null;
  checked_in_at: string | null;
  checked_out_at: string | null;
  created_at: string;
  account_id: number | null;
  business: { id: number; name: string; business_unique_id: string } | null;
  room: { id: number; number: string | null; room_type: string | null } | null;
  href_account: string | null;
  href_business: string;
}

export interface AdminTransactionDetail {
  id: number;
  reference_code: string;
  amount: number;
  transaction_type: string;
  status: string;
  payment_method: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  account_id: number | null;
  business_id: number | null;
  account: {
    id: number;
    email: string;
    name: string;
    account_unique_id: string;
  } | null;
  business: { id: number; name: string; business_unique_id: string } | null;
  href_account: string | null;
  href_business: string | null;
}

export interface PlatformWithdrawal {
  id: number;
  amount: number;
  status: string;
  description: string | null;
  created_at: string;
  metadata: {
    transfer_code?: string;
    paystack_fee?: number;
    paystack_transfer_fee?: number;
    net_amount?: number;
    company_bank_account_id?: number;
  } | null;
}

// Custom base query with cookie auth and 401 handling
const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { endpoint }) => {
    headers.set("X-Client-Platform", "web-super");

    if (endpoint !== "uploadNewsletterAsset" && endpoint !== "recordBusinessPartnerAgreement") {
      headers.set("Content-Type", "application/json");
    }

    return headers;
  },
});

// Wrapper to handle 401 responses
const baseQueryWith401Handler = async (
  args: Parameters<typeof baseQueryWithAuth>[0],
  api: Parameters<typeof baseQueryWithAuth>[1],
  extraOptions: Parameters<typeof baseQueryWithAuth>[2]
) => {
  const result = await baseQueryWithAuth(args, api, extraOptions);

  // Handle 401 Unauthorized — but not during login/2FA challenge flows where
  // the caller shows inline errors (wrong password or invalid OTP code).
  if (result.error && result.error.status === 401) {
    const url = typeof args === "string" ? args : args.url;
    const isAuthChallengeRequest =
      url.includes("/admins/sign_in") ||
      url.includes("/admins/two_factor/verify");

    if (!isAuthChallengeRequest) {
      api.dispatch(logoutAction());
      storageLogout();
      void import("../store").then(({ persistor }) => {
        void persistor.purge();
      });

      if (typeof window !== "undefined") {
        window.location.href = "/";
      }
    }
  }

  return result;
};

export const apiService = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Account", "Business", "SupportTicket", "SupportTicketStats", "AdminStaff", "AdminActivity", "SystemJob", "Payout", "CompanyBankAccount", "Marketer", "PromoCode", "Newsletter", "PromotionalContact", "PromotionalScrape", "PushDevice", "DesktopRelease", "CryptoFundingRate"],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/admins/sign_in",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: LoginResponse, meta?: { response?: Response }) => {
        const authHeader = meta?.response?.headers.get("Authorization");
        const token = authHeader?.replace("Bearer ", "") || "";
        return { ...response, token };
      },
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/admins/sign_out",
        method: "DELETE",
      }),
    }),
    verifyTwoFactor: builder.mutation<VerifyTwoFactorResponse, VerifyTwoFactorRequest>({
      query: (body) => ({
        url: "/admins/two_factor/verify",
        method: "POST",
        body,
      }),
      transformResponse: (response: VerifyTwoFactorResponse, meta?: { response?: Response }) => {
        const authHeader = meta?.response?.headers.get("Authorization");
        const token = authHeader?.replace("Bearer ", "") || "";
        return { ...response, token };
      },
    }),
    regenerateBackupCodes: builder.mutation<BackupCodesResponse, void>({
      query: () => ({
        url: "/admins/two_factor/backup_codes",
        method: "POST",
      }),
    }),
    resetTwoFactor: builder.mutation<{ status?: { code: number; message: string } }, void>({
      query: () => ({
        url: "/admins/two_factor",
        method: "DELETE",
      }),
    }),
    getDashboardSummary: builder.query<DashboardSummary, void>({
      query: () => "/api/v1/admin/dashboard_summary",
    }),
    getAccounts: builder.query<GetAccountsResponse, GetAccountsParams>({
      query: ({ page = 1, search, status } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (status && status !== "all") params.set("status", status);
        return `/api/v1/admin/accounts?${params.toString()}`;
      },
      providesTags: ["Account"],
    }),
    getAccount: builder.query<GetAccountResponse, number | string>({
      query: (id) => `/api/v1/admin/accounts/${id}`,
      providesTags: (_result, _err, id) => [{ type: "Account", id }],
    }),
    suspendAccount: builder.mutation<AccountActionResponse, { id: number | string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/api/v1/admin/accounts/${id}/suspend`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Account", { type: "Account", id }],
    }),
    activateAccount: builder.mutation<AccountActionResponse, { id: number | string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/api/v1/admin/accounts/${id}/activate`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Account", { type: "Account", id }],
    }),
    sendAccountNotification: builder.mutation<
      { message: string; notification_id?: number; broadcast_id?: number; target_type?: string; segment?: string },
      {
        title: string;
        message: string;
        target_type: "account_id" | "segment" | "all" | "guests" | "all_devices";
        account_id?: number | string;
        segment?: string;
        route?: string;
        data?: Record<string, unknown>;
      }
    >({
      query: (body) => ({
        url: "/api/v1/admin/account_notifications",
        method: "POST",
        body,
      }),
    }),
    generatePushNotificationSuggestions: builder.mutation<
      { suggestions: PushNotificationSuggestion[] },
      {
        prompt: string;
        context?: {
          target_type?: string;
          segment?: string | null;
          audience_label?: string;
        };
      }
    >({
      query: (body) => ({
        url: "/api/v1/admin/push_notification_suggestions",
        method: "POST",
        body,
      }),
    }),
    getPushDevices: builder.query<
      { stats: PushDeviceStats; devices: AdminPushDevice[]; meta: AccountsMeta },
      { page?: number; kind?: "all" | "account" | "guest"; platform?: "all" | "ios" | "android" | "web"; status?: "all" | "active" | "disabled" }
    >({
      query: ({ page = 1, kind = "all", platform = "all", status = "all" } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (kind !== "all") params.set("kind", kind);
        if (platform !== "all") params.set("platform", platform);
        if (status !== "all") params.set("status", status);
        return `/api/v1/admin/push_devices?${params.toString()}`;
      },
      providesTags: ["PushDevice"],
    }),
    getAccountReservations: builder.query<{ reservations: AccountReservation[]; meta: AccountsMeta }, { id: number | string; page?: number; status?: string }>({
      query: ({ id, page = 1, status }) => {
        const params = new URLSearchParams({ page: String(page) });
        if (status && status !== "all") params.set("status", status);
        return `/api/v1/admin/accounts/${id}/reservations?${params.toString()}`;
      },
    }),
    getAccountTransactions: builder.query<{ transactions: AccountTransaction[]; meta: AccountsMeta }, { id: number | string; page?: number; transaction_type?: string }>({
      query: ({ id, page = 1, transaction_type }) => {
        const params = new URLSearchParams({ page: String(page) });
        if (transaction_type && transaction_type !== "all") params.set("transaction_type", transaction_type);
        return `/api/v1/admin/accounts/${id}/transactions?${params.toString()}`;
      },
    }),

    // ── Business endpoints ──────────────────────────────────────────────────
    getBusinesses: builder.query<GetBusinessesResponse, GetBusinessesParams>({
      query: ({ page = 1, search, status, verification, category_id } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (status && status !== "all") params.set("status", status);
        if (verification && verification !== "all") params.set("verification", verification);
        if (category_id) params.set("category_id", String(category_id));
        return `/api/v1/admin/businesses?${params.toString()}`;
      },
      providesTags: ["Business"],
    }),
    getBusiness: builder.query<GetBusinessResponse, number | string>({
      query: (id) => `/api/v1/admin/businesses/${id}`,
      providesTags: (_result, _err, id) => [{ type: "Business", id }],
    }),
    createBusinessAdmin: builder.mutation<
      { message: string; member: BusinessMember },
      { id: number | string; email: string; first_name: string; last_name: string }
    >({
      query: ({ id, email, first_name, last_name }) => ({
        url: `/api/v1/admin/businesses/${id}/admins`,
        method: "POST",
        body: { email, first_name, last_name },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    lockBusinessMember: builder.mutation<
      { message: string },
      { businessId: number | string; memberId: number; reason: string }
    >({
      query: ({ businessId, memberId, reason }) => ({
        url: `/api/v1/admin/businesses/${businessId}/members/${memberId}/lock`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    unlockBusinessMember: builder.mutation<
      { message: string },
      { businessId: number | string; memberId: number; reason?: string }
    >({
      query: ({ businessId, memberId, reason }) => ({
        url: `/api/v1/admin/businesses/${businessId}/members/${memberId}/unlock`,
        method: "PATCH",
        body: reason ? { reason } : {},
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    suspendBusiness: builder.mutation<BusinessActionResponse, { id: number | string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/api/v1/admin/businesses/${id}/suspend`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    activateBusiness: builder.mutation<BusinessActionResponse, { id: number | string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/api/v1/admin/businesses/${id}/activate`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    verifyBusiness: builder.mutation<BusinessActionResponse, VerifyBusinessParams>({
      query: ({ id, status, notes, reason }) => ({
        url: `/api/v1/admin/businesses/${id}/verify`,
        method: "PATCH",
        body: { status, notes, reason },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    setBusinessCommission: builder.mutation<{ message: string; commission_rate: number | null }, { id: number | string; commission_rate: number | null }>({
      query: ({ id, commission_rate }) => ({
        url: `/api/v1/admin/businesses/${id}/set_commission`,
        method: "PATCH",
        body: { commission_rate },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    setBusinessFeatured: builder.mutation<BusinessActionResponse, { id: number | string; is_featured: boolean }>({
      query: ({ id, is_featured }) => ({
        url: `/api/v1/admin/businesses/${id}/set_featured`,
        method: "PATCH",
        body: { is_featured },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    extendBusinessTrial: builder.mutation<
      { message: string; business: BusinessDetail },
      { id: number | string; amount: number; unit: "days" | "weeks" }
    >({
      query: ({ id, amount, unit }) => ({
        url: `/api/v1/admin/businesses/${id}/extend_trial`,
        method: "PATCH",
        body: { amount, unit },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    setBusinessCancellationFee: builder.mutation<{ message: string; cancellation_fee_percentage: number | null }, { id: number | string; cancellation_fee_percentage: number | null }>({
      query: ({ id, cancellation_fee_percentage }) => ({
        url: `/api/v1/admin/businesses/${id}/set_cancellation_fee`,
        method: "PATCH",
        body: { cancellation_fee_percentage },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    recordBusinessPartnerAgreement: builder.mutation<
      { message: string; business: BusinessDetail; partner_agreement: PartnerAgreementAdmin },
      { id: number | string; full_name: string; role: string; signed_at?: string; file?: File | null }
    >({
      query: ({ id, full_name, role, signed_at, file }) => {
        const formData = new FormData();
        formData.append("full_name", full_name);
        formData.append("role", role);
        if (signed_at) formData.append("signed_at", signed_at);
        if (file) formData.append("file", file);
        return {
          url: `/api/v1/admin/businesses/${id}/partner_agreement`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (_result, _err, { id }) => ["Business", { type: "Business", id }],
    }),
    purgeBusinessPartnerAgreementSignedCopy: builder.mutation<
      { message: string; business: BusinessDetail },
      number | string
    >({
      query: (id) => ({
        url: `/api/v1/admin/businesses/${id}/partner_agreement/signed_copy`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _err, id) => ["Business", { type: "Business", id }],
    }),
    verifyBankAccount: builder.mutation<VerifyBankAccountResponse, VerifyBankAccountParams>({
      query: ({ businessId, id }) => ({
        url: `/api/v1/admin/businesses/${businessId}/bank_accounts/${id}/verify`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    rejectBankAccount: builder.mutation<VerifyBankAccountResponse, VerifyBankAccountParams & { reason: string }>({
      query: ({ businessId, id, reason }) => ({
        url: `/api/v1/admin/businesses/${businessId}/bank_accounts/${id}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    banBankAccount: builder.mutation<VerifyBankAccountResponse, VerifyBankAccountParams & { reason: string }>({
      query: ({ businessId, id, reason }) => ({
        url: `/api/v1/admin/businesses/${businessId}/bank_accounts/${id}/ban`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    unbanBankAccount: builder.mutation<VerifyBankAccountResponse, VerifyBankAccountParams & { reason: string }>({
      query: ({ businessId, id, reason }) => ({
        url: `/api/v1/admin/businesses/${businessId}/bank_accounts/${id}/unban`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (_result, _err, { businessId }) => ["Business", { type: "Business", id: businessId }],
    }),
    getBusinessReservations: builder.query<{ reservations: BusinessReservation[]; meta: AccountsMeta }, { id: number | string; page?: number; status?: string }>({
      query: ({ id, page = 1, status }) => {
        const params = new URLSearchParams({ page: String(page) });
        if (status && status !== "all") params.set("status", status);
        return `/api/v1/admin/businesses/${id}/reservations?${params.toString()}`;
      },
    }),
    getBusinessTransactions: builder.query<{ transactions: BusinessTransaction[]; meta: AccountsMeta }, { id: number | string; page?: number; transaction_type?: string }>({
      query: ({ id, page = 1, transaction_type }) => {
        const params = new URLSearchParams({ page: String(page) });
        if (transaction_type && transaction_type !== "all") params.set("transaction_type", transaction_type);
        return `/api/v1/admin/businesses/${id}/transactions?${params.toString()}`;
      },
    }),
    getBusinessAnalytics: builder.query<BusinessAnalytics, number | string>({
      query: (id) => `/api/v1/admin/businesses/${id}/analytics`,
    }),
    getBusinessReviews: builder.query<GetBusinessReviewsResponse, { id: number | string; page?: number }>({
      query: ({ id, page = 1 }) => {
        const params = new URLSearchParams({ page: String(page) });
        return `/api/v1/admin/businesses/${id}/reviews?${params.toString()}`;
      },
    }),

    // ── Support Tickets endpoints ───────────────────────────────────────────
    getSupportTickets: builder.query<GetSupportTicketsResponse, GetSupportTicketsParams>({
      query: ({ page = 1, status, priority, category, business_id, search } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (status && status !== "all") params.set("status", status);
        if (priority && priority !== "all") params.set("priority", priority);
        if (category && category !== "all") params.set("category", category);
        if (business_id) params.set("business_id", String(business_id));
        if (search) params.set("search", search);
        return `/api/v1/admin/support_tickets?${params.toString()}`;
      },
      providesTags: ["SupportTicket"],
    }),
    getSupportTicketStats: builder.query<SupportTicketStats, void>({
      query: () => '/api/v1/admin/support_tickets/stats',
      providesTags: ["SupportTicketStats"],
    }),
    getSupportTicket: builder.query<GetSupportTicketResponse, number | string>({
      query: (id) => `/api/v1/admin/support_tickets/${id}`,
      providesTags: (_result, _err, id) => [{ type: "SupportTicket", id }],
    }),
    getAssignableAdmins: builder.query<{ admins: AssignableAdmin[] }, void>({
      query: () => "/api/v1/admin/support_tickets/assignable_admins",
    }),
    assignSupportTicket: builder.mutation<{ message: string; ticket: SupportTicket }, { id: number | string; admin_id: number | string }>({
      query: ({ id, admin_id }) => ({
        url: `/api/v1/admin/support_tickets/${id}/assign`,
        method: "PATCH",
        body: { admin_id },
      }),
      invalidatesTags: (_result, _err, { id }) => ["SupportTicket", "SupportTicketStats", { type: "SupportTicket", id }],
    }),
    updateSupportTicketStatus: builder.mutation<{ message: string; ticket: SupportTicket }, { id: number | string; status: string }>({
      query: ({ id, status }) => ({
        url: `/api/v1/admin/support_tickets/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _err, { id }) => ["SupportTicket", "SupportTicketStats", { type: "SupportTicket", id }],
    }),
    replyToSupportTicket: builder.mutation<{ message: string; support_message: SupportMessage }, { id: number | string; body: string }>({
      query: ({ id, body }) => ({
        url: `/api/v1/admin/support_tickets/${id}/messages`,
        method: "POST",
        body: { body },
      }),
      invalidatesTags: (_result, _err, { id }) => ["SupportTicket", "SupportTicketStats", { type: "SupportTicket", id }],
    }),
    suggestSupportReply: builder.mutation<{ reply: string }, { id: number | string; instruction: string }>({
      query: ({ id, instruction }) => ({
        url: `/api/v1/admin/support_tickets/${id}/suggest_reply`,
        method: "POST",
        body: { instruction },
      }),
    }),

    // ── Admin Staff endpoints ───────────────────────────────────────────────
    getAdminStaff: builder.query<GetAdminStaffResponse, GetAdminStaffParams>({
      query: ({ page = 1, search, role } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (role && role !== "all") params.set("role", role);
        return `/api/v1/admin/staff?${params.toString()}`;
      },
      providesTags: ["AdminStaff"],
    }),
    getAdminStaffMember: builder.query<GetAdminStaffMemberResponse, number | string>({
      query: (id) => `/api/v1/admin/staff/${id}`,
      providesTags: (_result, _err, id) => [{ type: "AdminStaff", id }],
    }),
    inviteAdminStaff: builder.mutation<{ staff: AdminStaff }, InviteAdminStaffRequest>({
      query: (body) => ({
        url: "/api/v1/admin/staff",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminStaff"],
    }),
    updateAdminStaff: builder.mutation<{ staff: AdminStaff }, UpdateAdminStaffRequest>({
      query: ({ id, admin }) => ({
        url: `/api/v1/admin/staff/${id}`,
        method: "PATCH",
        body: { admin },
      }),
      invalidatesTags: (_result, _err, { id }) => ["AdminStaff", { type: "AdminStaff", id }],
    }),
    deactivateAdminStaff: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/staff/${id}/deactivate`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _err, id) => ["AdminStaff", { type: "AdminStaff", id }],
    }),
    reactivateAdminStaff: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/staff/${id}/reactivate`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _err, id) => ["AdminStaff", { type: "AdminStaff", id }],
    }),
    removeAdminStaff: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/staff/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminStaff"],
    }),
    resetStaffTwoFactor: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/staff/${id}/reset_two_factor`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _err, id) => ["AdminStaff", { type: "AdminStaff", id }],
    }),

    // ── Password change ─────────────────────────────────────────────────────
    changePassword: builder.mutation<{ status: { code: number; message: string } }, { current_password: string; password: string; password_confirmation: string }>({
      query: (passwords) => ({
        url: "/admin_details/change_password",
        method: "PUT",
        body: { admin: passwords },
      }),
    }),

    // ── Profile update ──────────────────────────────────────────────────────
    updateAdminProfile: builder.mutation<{ status: { code: number; message: string }; data: import("../slices/authSlice").Admin }, {
      first_name?: string; last_name?: string; other_name?: string;
      phone_number?: string; address?: string; zip_code?: string;
      gender?: string; date_of_birth?: string;
    }>({
      query: (profileData) => ({
        url: "/admin_details",
        method: "PATCH",
        body: { admin: profileData },
      }),
    }),
    getAdminActivities: builder.query<GetAdminActivitiesResponse, GetAdminActivitiesParams>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.set("page", String(params.page));
        if (params.action_type) queryParams.set("action_type", params.action_type);
        if (params.date_from) queryParams.set("date_from", params.date_from);
        if (params.date_to) queryParams.set("date_to", params.date_to);
        return `/api/v1/admin/activities?${queryParams.toString()}`;
      },
      providesTags: ["AdminActivity"],
    }),
    analyzeAdminActivities: builder.mutation<
      { report: ActivityAiReport; analyzed_count: number },
      { action_type?: string; date_from?: string; date_to?: string; query?: string }
    >({
      query: (body) => ({
        url: "/api/v1/admin/activities/analyze",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminActivity"],
    }),

    // ── System Jobs endpoints ───────────────────────────────────────────────
    getSystemJobs: builder.query<{ jobs: SystemJob[]; meta: AccountsMeta }, { page?: number; status?: string; search?: string }>({
      query: ({ page = 1, status, search } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (status && status !== "all") params.set("status", status);
        if (search) params.set("search", search);
        return `/api/v1/admin/system_jobs?${params.toString()}`;
      },
      providesTags: ["SystemJob"],
    }),
    getSystemJob: builder.query<{ job: SystemJob }, number | string>({
      query: (id) => `/api/v1/admin/system_jobs/${id}`,
      providesTags: (_result, _err, id) => [{ type: "SystemJob", id }],
    }),
    getSystemJobStats: builder.query<SystemJobStats, void>({
      query: () => "/api/v1/admin/system_jobs/stats",
      providesTags: ["SystemJob"],
    }),
    deleteSystemJob: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({ url: `/api/v1/admin/system_jobs/${id}`, method: "DELETE" }),
      invalidatesTags: ["SystemJob"],
    }),
    retrySystemJob: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({ url: `/api/v1/admin/system_jobs/${id}/retry`, method: "PATCH" }),
      invalidatesTags: ["SystemJob"],
    }),
    retryAllFailedJobs: builder.mutation<{ message: string }, void>({
      query: () => ({ url: "/api/v1/admin/system_jobs/retry_all_failed", method: "PATCH" }),
      invalidatesTags: ["SystemJob"],
    }),
    deleteAllCompletedJobs: builder.mutation<{ message: string }, void>({
      query: () => ({ url: "/api/v1/admin/system_jobs/delete_all_completed", method: "DELETE" }),
      invalidatesTags: ["SystemJob"],
    }),
    getRecurringTasks: builder.query<{ recurring_tasks: { key: string; schedule: string; class_name: string | null; command: string | null; queue_name: string | null; priority: number; static: boolean; description: string | null }[] }, void>({
      query: () => "/api/v1/admin/system_jobs/recurring_tasks",
      providesTags: ["SystemJob"],
    }),
    triggerRecurringTask: builder.mutation<{ message: string }, string>({
      query: (key) => ({ url: "/api/v1/admin/system_jobs/trigger_recurring", method: "POST", body: { key } }),
      invalidatesTags: ["SystemJob"],
    }),

    // ── Payout endpoints ────────────────────────────────────────────────────
    getPayouts: builder.query<{ payouts: Payout[]; meta: AccountsMeta }, { page?: number; status?: string; search?: string }>({
      query: ({ page = 1, status, search } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (status && status !== "all") params.set("status", status);
        if (search) params.set("search", search);
        return `/api/v1/admin/payouts?${params.toString()}`;
      },
      providesTags: ["Payout"],
    }),
    getPayoutStats: builder.query<PayoutStats, void>({
      query: () => "/api/v1/admin/payouts/stats",
      providesTags: ["Payout"],
    }),
    approvePayout: builder.mutation<{ message: string; payout: Payout }, number | string>({
      query: (id) => ({ url: `/api/v1/admin/payouts/${id}/approve`, method: "PATCH" }),
      invalidatesTags: ["Payout"],
    }),
    rejectPayout: builder.mutation<{ message: string; payout: Payout }, { id: number | string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/api/v1/admin/payouts/${id}/reject`, method: "PATCH", body: { reason } }),
      invalidatesTags: ["Payout"],
    }),
    getPayoutStatus: builder.query<{ payouts_paused: boolean }, void>({
      query: () => "/api/v1/admin/payouts/payout_status",
      providesTags: ["Payout"],
    }),
    togglePayoutPause: builder.mutation<{ message: string; payouts_paused: boolean }, void>({
      query: () => ({ url: "/api/v1/admin/payouts/toggle_payout_pause", method: "PATCH" }),
      invalidatesTags: ["Payout"],
    }),

    // ── Cancellation Fees endpoint ──────────────────────────────────────────
    getCancellationFees: builder.query<{
      fees: CancellationFee[];
      stats: { total_amount: number; this_month_amount: number; total_count: number };
      meta: AccountsMeta;
    }, { page?: number; search?: string }>({
      query: ({ page = 1, search } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        return `/api/v1/admin/cancellation_fees?${params.toString()}`;
      },
      providesTags: ["Payout"],
    }),

    getAdWalletTransactions: builder.query<
      {
        transactions: AdWalletTransaction[];
        stats: AdWalletTransactionsStats;
        meta: AccountsMeta;
      },
      GetAdWalletTransactionsParams
    >({
      query: ({
        page = 1,
        direction,
        source,
        business_id,
        campaign_id,
        from,
        to,
        search,
        profit_only,
      } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (direction) params.set("direction", direction);
        if (source) params.set("source", source);
        if (business_id) params.set("business_id", String(business_id));
        if (campaign_id) params.set("campaign_id", String(campaign_id));
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        if (search) params.set("search", search);
        if (profit_only) params.set("profit_only", "true");
        return `/api/v1/admin/ad_wallet_transactions?${params.toString()}`;
      },
      providesTags: ["Payout"],
    }),

    // ── Analytics endpoint ──────────────────────────────────────────────────
    getAnalyticsSummary: builder.query<AnalyticsSummary, GetAnalyticsSummaryParams>({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.start_date) queryParams.set("start_date", params.start_date);
        if (params.end_date) queryParams.set("end_date", params.end_date);
        return `/api/v1/admin/analytics/summary?${queryParams.toString()}`;
      },
    }),

    // ── Company Bank Account endpoints ──────────────────────────────────────
    getCompanyBankAccounts: builder.query<{ company_bank_accounts: CompanyBankAccount[] }, void>({
      query: () => "/api/v1/admin/company_bank_accounts",
      providesTags: ["CompanyBankAccount"],
    }),
    createCompanyBankAccount: builder.mutation<{ message: string; company_bank_account: CompanyBankAccount }, Partial<CompanyBankAccount>>({
      query: (body) => ({
        url: "/api/v1/admin/company_bank_accounts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CompanyBankAccount"],
    }),
    deleteCompanyBankAccount: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/company_bank_accounts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CompanyBankAccount"],
    }),
    withdrawPlatformRevenue: builder.mutation<{ message: string; transfer_code: string }, { amount: number; company_bank_account_id: number }>({
      query: (body) => ({
        url: "/api/v1/admin/company_withdrawals/withdraw",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CompanyBankAccount"],
    }),
    getPlatformWithdrawals: builder.query<{ wallet_balance: number; withdrawals: PlatformWithdrawal[] }, void>({
      query: () => "/api/v1/admin/company_withdrawals",
      providesTags: ["CompanyBankAccount"],
    }),

    // ── Paystack banks ───────────────────────────────────────────────────────
    getPaystackBanks: builder.query<{ data: PaystackBank[] }, void>({
      query: () => "/api/v1/banks",
    }),
    resolvePaystackAccount: builder.query<{ data: { account_name: string; account_number: string } }, { account_number: string; bank_code: string }>({
      query: ({ account_number, bank_code }) =>
        `/api/v1/banks/resolve_account?account_number=${account_number}&bank_code=${bank_code}`,
    }),

    // ── Promo codes endpoints ───────────────────────────────────────────
    getPromoCodes: builder.query<{ 
      promo_codes: PromoCode[]; 
      meta?: AccountsMeta;
      stats?: {
        total_count: number;
        active_count: number;
        total_redemptions: number;
        avg_discount: number;
      }
    }, { page?: number }>({
      query: ({ page = 1 } = {}) => `/api/v1/admin/promo_codes?page=${page}`,
      transformResponse: (response: {
        promo_codes?: PromoCode[];
        meta?: AccountsMeta;
        stats?: {
          total_count?: number;
          active_count?: number;
          total_redemptions?: number;
          avg_discount?: number;
        };
      }) => ({
        promo_codes: (response.promo_codes ?? []).map((p) => ({
          ...p,
          discount_value: Number(p.discount_value ?? 0),
          usage_count: Number(p.usage_count ?? 0),
          usage_limit: p.usage_limit != null ? Number(p.usage_limit) : null,
          per_customer_limit: p.per_customer_limit != null ? Number(p.per_customer_limit) : null,
        })),
        meta: response.meta
          ? {
              current_page: Number(response.meta.current_page ?? 1),
              total_pages: Number(response.meta.total_pages ?? 1),
              total_count: Number(response.meta.total_count ?? 0),
              per_page: Number(response.meta.per_page ?? 0),
            }
          : undefined,
        stats: response.stats
          ? {
              total_count: Number(response.stats.total_count ?? 0),
              active_count: Number(response.stats.active_count ?? 0),
              total_redemptions: Number(response.stats.total_redemptions ?? 0),
              avg_discount: Number(response.stats.avg_discount ?? 0),
            }
          : undefined,
      }),
      providesTags: ["PromoCode"],
    }),
    createPromoCode: builder.mutation<{ promo_code: PromoCode }, Partial<PromoCode>>({
      query: (promo_code) => ({
        url: "/api/v1/admin/promo_codes",
        method: "POST",
        body: { promo_code },
      }),
      invalidatesTags: ["PromoCode"],
    }),
    updatePromoCode: builder.mutation<{ promo_code: PromoCode }, { id: number; promo_code: Partial<PromoCode> }>({
      query: ({ id, promo_code }) => ({
        url: `/api/v1/admin/promo_codes/${id}`,
        method: "PATCH",
        body: { promo_code },
      }),
      invalidatesTags: ["PromoCode"],
    }),

    // ── Desktop releases (Shettar Business) ─────────────────────────────────
    getDesktopReleases: builder.query<
      { releases: DesktopRelease[]; meta?: AccountsMeta },
      { page?: number; channel?: string }
    >({
      query: ({ page = 1, channel } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (channel) params.set("channel", channel);
        return `/api/v1/admin/desktop_releases?${params.toString()}`;
      },
      providesTags: ["DesktopRelease"],
    }),
    updateDesktopRelease: builder.mutation<
      { release: DesktopRelease; message?: string },
      { id: number; desktop_release: Partial<Pick<DesktopRelease, "notes" | "active">> }
    >({
      query: ({ id, desktop_release }) => ({
        url: `/api/v1/admin/desktop_releases/${id}`,
        method: "PATCH",
        body: { desktop_release },
      }),
      invalidatesTags: ["DesktopRelease"],
    }),
    deleteDesktopRelease: builder.mutation<{ message?: string }, number>({
      query: (id) => ({
        url: `/api/v1/admin/desktop_releases/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["DesktopRelease"],
    }),

    // ── Newsletter endpoints ────────────────────────────────────────────────
    getNewsletters: builder.query<{ newsletters: Newsletter[]; meta: AccountsMeta }, { page?: number; audience?: Newsletter["audience"] }>({
      query: ({ page = 1, audience } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (audience) params.set("audience", audience);
        return `/api/v1/admin/newsletters?${params.toString()}`;
      },
      providesTags: ["Newsletter"],
    }),
    getNewsletter: builder.query<{ newsletter: Newsletter }, number | string>({
      query: (id) => `/api/v1/admin/newsletters/${id}`,
      providesTags: (_result, _err, id) => [{ type: "Newsletter", id }],
    }),
    createNewsletter: builder.mutation<{ newsletter: Newsletter }, NewsletterPayload>({
      query: (newsletter) => ({
        url: "/api/v1/admin/newsletters",
        method: "POST",
        body: { newsletter },
      }),
      invalidatesTags: ["Newsletter"],
    }),
    updateNewsletter: builder.mutation<{ newsletter: Newsletter }, { id: number | string; newsletter: Partial<NewsletterPayload> }>({
      query: ({ id, newsletter }) => ({
        url: `/api/v1/admin/newsletters/${id}`,
        method: "PATCH",
        body: { newsletter },
      }),
      invalidatesTags: (_result, _err, { id }) => ["Newsletter", { type: "Newsletter", id }],
    }),
    sendNewsletter: builder.mutation<{ message: string; newsletter: Newsletter }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/newsletters/${id}/send`,
        method: "POST",
      }),
      invalidatesTags: (_result, _err, id) => ["Newsletter", { type: "Newsletter", id }],
    }),
    testNewsletter: builder.mutation<
      { message: string },
      { id: number | string; email?: string }
    >({
      query: ({ id, email }) => ({
        url: `/api/v1/admin/newsletters/${id}/test`,
        method: "POST",
        body: email ? { email } : {},
      }),
    }),
    deleteNewsletter: builder.mutation<{ message: string }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/newsletters/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Newsletter"],
    }),
    resendNewsletter: builder.mutation<{ message: string; newsletter: Newsletter }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/newsletters/${id}/resend`,
        method: "POST",
      }),
      invalidatesTags: ["Newsletter"],
    }),
    retryNewsletterDelivery: builder.mutation<{ message: string; newsletter: Newsletter }, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/newsletters/${id}/retry`,
        method: "POST",
      }),
      invalidatesTags: ["Newsletter"],
    }),
    uploadNewsletterAsset: builder.mutation<{ url: string; asset_id: number }, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/api/v1/admin/newsletter_assets",
          method: "POST",
          body: formData,
        };
      },
    }),
    deleteNewsletterAsset: builder.mutation<void, number | string>({
      query: (id) => ({
        url: `/api/v1/admin/newsletter_assets/${id}`,
        method: "DELETE",
      }),
    }),

    getPromotionalContacts: builder.query<
      { contacts: PromotionalContact[]; total_count: number; active_count: number; meta: AccountsMeta },
      { page?: number; q?: string; status?: "active" | "achieved" }
    >({
      query: ({ page = 1, q, status } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (q) params.set("q", q);
        if (status) params.set("status", status);
        return `/api/v1/admin/promotional_contacts?${params.toString()}`;
      },
      providesTags: ["PromotionalContact"],
    }),
    createPromotionalContact: builder.mutation<
      { contact: PromotionalContact; total_count: number },
      { email: string; name?: string }
    >({
      query: (body) => ({
        url: "/api/v1/admin/promotional_contacts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PromotionalContact"],
    }),
    importPromotionalContacts: builder.mutation<
      { imported: number; duplicates: number; invalid: number; total_count: number },
      File
    >({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/api/v1/admin/promotional_contacts/import",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["PromotionalContact"],
    }),
    deletePromotionalContact: builder.mutation<{ message: string; total_count: number; active_count: number }, number>({
      query: (id) => ({
        url: `/api/v1/admin/promotional_contacts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PromotionalContact"],
    }),
    achievePromotionalContact: builder.mutation<{ contact: PromotionalContact; active_count: number }, number>({
      query: (id) => ({
        url: `/api/v1/admin/promotional_contacts/${id}/achieve`,
        method: "POST",
      }),
      invalidatesTags: ["PromotionalContact"],
    }),
    createPromotionalScrape: builder.mutation<
      { scrape: PromotionalScrape },
      { line_of_business: string; country: string; state?: string; city?: string; time_limit_seconds: number }
    >({
      query: (body) => ({
        url: "/api/v1/admin/promotional_scrapes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PromotionalScrape"],
    }),
    getPromotionalScrape: builder.query<{ scrape: PromotionalScrape }, number>({
      query: (id) => `/api/v1/admin/promotional_scrapes/${id}`,
      providesTags: (_result, _err, id) => [{ type: "PromotionalScrape", id }],
    }),
    stopPromotionalScrape: builder.mutation<{ scrape: PromotionalScrape }, number>({
      query: (id) => ({
        url: `/api/v1/admin/promotional_scrapes/${id}/stop`,
        method: "POST",
      }),
      invalidatesTags: (_result, _err, id) => [{ type: "PromotionalScrape", id }],
    }),
    savePromotionalScrape: builder.mutation<{ saved: number; skipped: number; active_count: number }, { id: number; emails: string[] }>({
      query: ({ id, emails }) => ({
        url: `/api/v1/admin/promotional_scrapes/${id}/save_contacts`,
        method: "POST",
        body: { emails },
      }),
      invalidatesTags: ["PromotionalContact", "PromotionalScrape"],
    }),

    // ── Marketers endpoints ───────────────────────────────────────────────
    getMarketers: builder.query<{ marketers: Marketer[]; meta: AccountsMeta }, { page?: number; search?: string; status?: string }>({
      query: ({ page = 1, search, status } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (status && status !== "all") params.set("status", status);
        return `/api/v1/admin/marketers?${params.toString()}`;
      },
      providesTags: ["Marketer"],
    }),
    createMarketer: builder.mutation<{ marketer: Marketer }, CreateMarketerPayload>({
      query: (marketer) => ({
        url: "/api/v1/admin/marketers",
        method: "POST",
        body: { marketer },
      }),
      invalidatesTags: ["Marketer"],
    }),
    getMarketer: builder.query<{ marketer: Marketer }, number | string>({
      query: (id) => `/api/v1/admin/marketers/${id}`,
      providesTags: ["Marketer"],
    }),
    getMarketerPerformance: builder.query<MarketerPerformance, number | string>({
      query: (id) => `/api/v1/admin/marketers/${id}/performance`,
    }),
    getMarketerTransactions: builder.query<
      { transactions: MarketerTransaction[]; meta: AccountsMeta },
      { id: number | string; page?: number; transaction_type?: string }
    >({
      query: ({ id, page = 1, transaction_type }) => {
        const params = new URLSearchParams({ page: String(page) });
        if (transaction_type && transaction_type !== "all") params.set("transaction_type", transaction_type);
        return `/api/v1/admin/marketers/${id}/transactions?${params.toString()}`;
      },
    }),
    updateMarketer: builder.mutation<{ marketer: Marketer }, { id: number; marketer: Partial<Marketer>; reason?: string }>({
      query: ({ id, marketer, reason }) => ({
        url: `/api/v1/admin/marketers/${id}`,
        method: "PATCH",
        body: { marketer, reason },
      }),
      invalidatesTags: ["Marketer"],
    }),

    // ── Octopus Search ──────────────────────────────────────────────────────
    octopusSearch: builder.query<OctopusSearchResponse, OctopusSearchParams>({
      query: ({ q, page = 1, per_page = 40, types } = { q: "" }) => {
        const params = new URLSearchParams({
          q: q || "",
          page: String(page),
          per_page: String(per_page),
        });
        if (types?.length) types.forEach((t) => params.append("types[]", t));
        return `/api/v1/admin/octopus_search?${params.toString()}`;
      },
    }),
    octopusSearchProfile: builder.query<
      { profile: OctopusSearchProfile },
      { account_id?: number | string; email?: string }
    >({
      query: ({ account_id, email }) => {
        const params = new URLSearchParams();
        if (account_id) params.set("account_id", String(account_id));
        if (email) params.set("email", email);
        return `/api/v1/admin/octopus_search/profile?${params.toString()}`;
      },
    }),
    octopusSearchAnalyze: builder.mutation<
      { report: OctopusAiReport },
      {
        q?: string;
        query?: string;
        account_id?: number | string;
        email?: string;
        hits?: OctopusSearchHit[];
      }
    >({
      query: (body) => ({
        url: "/api/v1/admin/octopus_search/analyze",
        method: "POST",
        body,
      }),
    }),
    getAdminReservation: builder.query<{ reservation: AdminReservationDetail }, number | string>({
      query: (id) => `/api/v1/admin/reservations/${id}`,
    }),
    getUtilityPurchases: builder.query<
      {
        snapshots: Record<
          "today" | "this_week" | "this_month" | "this_year" | "all_time",
          { purchase_count: number; volume: number; commission: number }
        >;
        stats: {
          purchase_count: number;
          volume: number;
          commission: number;
          by_product: Record<string, { purchase_count: number; volume: number; commission: number }>;
        };
        trend: { period: string; purchase_count: number; volume: number; commission: number }[];
        purchases: {
          id: number;
          reference_code: string;
          amount: number;
          status: string;
          product_type: string | null;
          provider: string | null;
          phone_number: string | null;
          vtpass_request_id: string | null;
          vtpass_transaction_id: string | null;
          vtpass_total_amount: number | null;
          vtpass_commission: number | null;
          shettar_commission: number;
          created_at: string;
          account: { id: number; email: string; name: string } | null;
        }[];
        meta: AccountsMeta;
      },
      {
        page?: number;
        search?: string;
        product_type?: string;
        status?: string;
        period?: string;
        from?: string;
        to?: string;
      }
    >({
      query: ({ page = 1, search, product_type, status, period, from, to } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (product_type) params.set("product_type", product_type);
        if (status) params.set("status", status);
        if (period) params.set("period", period);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        return `/api/v1/admin/utility_purchases?${params.toString()}`;
      },
    }),
    getPaystackFees: builder.query<
      {
        stats: { deposit_fees: number; payout_transfer_fees: number; shettar_transfer_fees: number };
        fees: {
          id: number;
          kind: string;
          source: string;
          amount: number;
          gross_amount: number | null;
          net_amount: number | null;
          paystack_reference: string | null;
          transaction_id: number | null;
          company_wallet_debited: boolean;
          account: { id: number; email: string } | null;
          business: { id: number; name: string } | null;
          created_at: string;
        }[];
        meta: AccountsMeta;
      },
      { page?: number; search?: string; kind?: string; source?: string }
    >({
      query: ({ page = 1, search, kind, source } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (kind) params.set("kind", kind);
        if (source) params.set("source", source);
        return `/api/v1/admin/paystack_fees?${params.toString()}`;
      },
    }),
    getCryptoFundingRates: builder.query<
      {
        deposits_enabled: boolean;
        treasury_configured: boolean;
        network: string;
        rates: {
          id: number;
          blockchain: string;
          asset: string;
          label: string;
          reference_rate: number | null;
          executable_rate_override: number | null;
          executable_rate: number | null;
          provider_fee_ngn: number;
          network_cost_ngn: number;
          safety_buffer_ngn: number;
          credit_rate: number | null;
          rate_source: string | null;
        }[];
      },
      void
    >({
      query: () => "/api/v1/admin/crypto_funding_rates",
      providesTags: ["CryptoFundingRate"],
    }),
    updateCryptoFundingStatus: builder.mutation<
      { deposits_enabled: boolean; treasury_configured: boolean; network: string },
      { deposits_enabled: boolean }
    >({
      query: ({ deposits_enabled }) => ({
        url: "/api/v1/admin/crypto_funding_rates/status",
        method: "PATCH",
        body: { deposits_enabled },
      }),
      invalidatesTags: ["CryptoFundingRate"],
    }),
    updateCryptoFundingRate: builder.mutation<
      { rate: { id: number; credit_rate: number | null; rate_source: string | null } },
      {
        id: number;
        executable_rate_override: string | null;
        provider_fee_ngn: string;
        network_cost_ngn: string;
        safety_buffer_ngn: string;
      }
    >({
      query: ({ id, ...crypto_funding_rate }) => ({
        url: `/api/v1/admin/crypto_funding_rates/${id}`,
        method: "PATCH",
        body: { crypto_funding_rate },
      }),
      invalidatesTags: ["CryptoFundingRate"],
    }),
    getAdminTransactions: builder.query<
      {
        transactions: AdminTransactionDetail[];
        stats: {
          total_count: number;
          completed_count: number;
          pending_count: number;
          failed_count: number;
          completed_amount: number;
          income_amount: number;
          withdrawal_amount: number;
        };
        meta: AccountsMeta;
      },
      {
        page?: number;
        search?: string;
        transaction_type?: string;
        status?: string;
        payment_method?: string;
        from?: string;
        to?: string;
      }
    >({
      query: ({ page = 1, search, transaction_type, status, payment_method, from, to } = {}) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set("search", search);
        if (transaction_type) params.set("transaction_type", transaction_type);
        if (status) params.set("status", status);
        if (payment_method) params.set("payment_method", payment_method);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        return `/api/v1/admin/transactions?${params.toString()}`;
      },
    }),
    getAdminTransaction: builder.query<{ transaction: AdminTransactionDetail }, number | string>({
      query: (id) => `/api/v1/admin/transactions/${id}`,
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useVerifyTwoFactorMutation,
  useRegenerateBackupCodesMutation,
  useResetTwoFactorMutation,
  useGetDashboardSummaryQuery,
  useGetAccountsQuery,
  useGetAccountQuery,
  useSuspendAccountMutation,
  useActivateAccountMutation,
  useSendAccountNotificationMutation,
  useGeneratePushNotificationSuggestionsMutation,
  useGetPushDevicesQuery,
  useGetAccountReservationsQuery,
  useGetAccountTransactionsQuery,
  useGetBusinessesQuery,
  useGetBusinessQuery,
  useCreateBusinessAdminMutation,
  useLockBusinessMemberMutation,
  useUnlockBusinessMemberMutation,
  useSuspendBusinessMutation,
  useActivateBusinessMutation,
  useVerifyBusinessMutation,
  useSetBusinessCommissionMutation,
  useSetBusinessFeaturedMutation,
  useSetBusinessCancellationFeeMutation,
  useExtendBusinessTrialMutation,
  useRecordBusinessPartnerAgreementMutation,
  usePurgeBusinessPartnerAgreementSignedCopyMutation,
  useVerifyBankAccountMutation,
  useRejectBankAccountMutation,
  useBanBankAccountMutation,
  useUnbanBankAccountMutation,
  useGetBusinessReservationsQuery,
  useGetBusinessTransactionsQuery,
  useGetBusinessAnalyticsQuery,
  useGetBusinessReviewsQuery,
  useGetSupportTicketsQuery,
  useGetSupportTicketStatsQuery,
  useGetSupportTicketQuery,
  useGetAssignableAdminsQuery,
  useAssignSupportTicketMutation,
  useUpdateSupportTicketStatusMutation,
  useReplyToSupportTicketMutation,
  useSuggestSupportReplyMutation,
  useGetAdminStaffQuery,
  useGetAdminStaffMemberQuery,
  useInviteAdminStaffMutation,
  useUpdateAdminStaffMutation,
  useDeactivateAdminStaffMutation,
  useReactivateAdminStaffMutation,
  useRemoveAdminStaffMutation,
  useResetStaffTwoFactorMutation,
  useChangePasswordMutation,
  useUpdateAdminProfileMutation,
  useGetAdminActivitiesQuery,
  useAnalyzeAdminActivitiesMutation,
  useGetSystemJobsQuery,
  useGetSystemJobQuery,
  useGetSystemJobStatsQuery,
  useDeleteSystemJobMutation,
  useRetrySystemJobMutation,
  useRetryAllFailedJobsMutation,
  useDeleteAllCompletedJobsMutation,
  useGetRecurringTasksQuery,
  useTriggerRecurringTaskMutation,
  useGetPayoutsQuery,
  useGetPayoutStatsQuery,
  useApprovePayoutMutation,
  useRejectPayoutMutation,
  useGetPayoutStatusQuery,
  useTogglePayoutPauseMutation,
  useGetCancellationFeesQuery,
  useGetAdWalletTransactionsQuery,
  useGetAnalyticsSummaryQuery,
  useGetCompanyBankAccountsQuery,
  useCreateCompanyBankAccountMutation,
  useDeleteCompanyBankAccountMutation,
  useWithdrawPlatformRevenueMutation,
  useGetPlatformWithdrawalsQuery,
  useGetPaystackBanksQuery,
  useLazyResolvePaystackAccountQuery,
  useGetPromoCodesQuery,
  useCreatePromoCodeMutation,
  useUpdatePromoCodeMutation,
  useGetDesktopReleasesQuery,
  useUpdateDesktopReleaseMutation,
  useDeleteDesktopReleaseMutation,
  useGetMarketersQuery,
  useGetMarketerQuery,
  useCreateMarketerMutation,
  useUpdateMarketerMutation,
  useGetMarketerPerformanceQuery,
  useGetMarketerTransactionsQuery,
  useGetNewslettersQuery,
  useGetNewsletterQuery,
  useCreateNewsletterMutation,
  useUpdateNewsletterMutation,
  useSendNewsletterMutation,
  useTestNewsletterMutation,
  useDeleteNewsletterMutation,
  useResendNewsletterMutation,
  useRetryNewsletterDeliveryMutation,
  useUploadNewsletterAssetMutation,
  useDeleteNewsletterAssetMutation,
  useGetPromotionalContactsQuery,
  useCreatePromotionalContactMutation,
  useImportPromotionalContactsMutation,
  useDeletePromotionalContactMutation,
  useAchievePromotionalContactMutation,
  useCreatePromotionalScrapeMutation,
  useGetPromotionalScrapeQuery,
  useStopPromotionalScrapeMutation,
  useSavePromotionalScrapeMutation,
  useOctopusSearchQuery,
  useLazyOctopusSearchQuery,
  useOctopusSearchProfileQuery,
  useOctopusSearchAnalyzeMutation,
  useGetAdminReservationQuery,
  useGetUtilityPurchasesQuery,
  useGetPaystackFeesQuery,
  useGetCryptoFundingRatesQuery,
  useUpdateCryptoFundingRateMutation,
  useUpdateCryptoFundingStatusMutation,
  useGetAdminTransactionsQuery,
  useGetAdminTransactionQuery,
} = apiService;

/** @deprecated Use useCreateBusinessAdminMutation */
export const useCreateBusinessOwnerMutation = useCreateBusinessAdminMutation;
