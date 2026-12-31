export type RoomType = "Standar" | "Premium";
export type RoomStatus = "terisi" | "kosong" | "perbaikan";
export type InvoiceStatus =
  | "belum_bayar"
  | "menunggu_verifikasi"
  | "lunas"
  | "ditolak";
export type PaymentMethod = "transfer" | "qris" | "tunai";
export type ExpenseCategory =
  | "Internet & WiFi"
  | "Air & Kebersihan"
  | "Perawatan"
  | "Listrik Umum"
  | "Lainnya";
export type ComplaintCategory =
  | "Fasilitas"
  | "Air & KM"
  | "WiFi"
  | "Keamanan"
  | "Lainnya";
export type ComplaintStatus = "baru" | "diproses" | "selesai";

export interface KosSettings {
  name: string;
  tagline: string;
  address: string;
  whatsapp: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  qrisNote: string;
  wifiName: string;
  wifiPassword: string;
  dueDay: number;
  standarPrice: number;
  premiumPrice: number;
  adminPin: string;
}

export interface Room {
  id: string;
  code: string;
  floor: number;
  type: RoomType;
  price: number;
  status: RoomStatus;
  features: string[];
  notes: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  occupation: string;
  emergencyContact: string;
  roomId: string;
  pin: string;
  checkInDate: string; // YYYY-MM-DD
  active: boolean;
  avatar?: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  tenantId: string;
  roomId: string;
  period: string; // YYYY-MM
  amount: number;
  extraFee: number;
  extraNote: string;
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  proofImage?: string;
  proofNote?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  period: string; // YYYY-MM
  category: ExpenseCategory;
  description: string;
  amount: number;
}

export interface Complaint {
  id: string;
  tenantId: string;
  roomId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  createdAt: string;
  managerNote?: string;
}

export interface KosDatabase {
  version: number;
  settings: KosSettings;
  rooms: Room[];
  tenants: Tenant[];
  invoices: Invoice[];
  expenses: Expense[];
  complaints: Complaint[];
}
