export type UserType = "sales" | "customer" | "prospect";

export interface User {
  id: number;
  type: UserType;
  kind: "individual" | "company";
  name: string;
  company: string | null;
  email: string;
  tel: string | null;
  siret: string | null;
  vatNumber: string | null;
  createdAt: string;
}

export interface UserRef {
  id: number;
  name: string;
  company: string | null;
}

export interface LineItem {
  id: number;
  name: string;
  description: string | null;
  quantity: number;
  unitPriceCents: number;
  vatRate: number;
  totalCents: number;
}

export type QuoteStatus = "draft" | "sent" | "accepted" | "declined";
export type InvoiceStatus = "pending" | "paid" | "canceled";

interface Document {
  id: number;
  number: string;
  customer: UserRef;
  createdAt: string;
  subtotalCents: number;
  vatCents: number;
  totalCents: number;
  items?: LineItem[];
}

export interface Quote extends Document {
  status: QuoteStatus;
  validUntil: string | null;
  author: UserRef | null;
  invoiceId: number | null;
}

export interface Invoice extends Document {
  status: InvoiceStatus;
  issuedAt: string | null;
  dueAt: string | null;
  paidAt: string | null;
  paymentLink: string | null;
  quoteId: number | null;
}

export interface Note {
  id: number;
  type: string;
  content: string | null;
  createdAt: string;
  author: UserRef | null;
  target: UserRef;
}

export interface Dashboard {
  stats: {
    prospects: number;
    customers: number;
    quotesOpenCents: number;
    invoicesPendingCents: number;
    invoicesPaidCents: number;
  };
  quotes: Quote[];
  invoices: Invoice[];
  users: User[];
  notes: Note[];
}

export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}
