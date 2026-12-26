export type Role = "owner" | "staff";
export type Sku = { id: string; label: string; price: number; stock: number; rack: string };
export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image: string;
  published: boolean;
  createdAt: string;
  skus: Sku[];
};
export type PublicProduct = Omit<Product, "skus"> & {
  skus: { id: string; label: string; price: number; available: number }[];
};
export type Promo = {
  id: string;
  name: string;
  enabled: boolean;
  kind: "once" | "weekly";
  start: string;
  end: string;
  days: number[];
  startTime: string;
  endTime: string;
  validFrom?: string;
  validUntil?: string;
};
export type Line = {
  skuId?: string;
  name: string;
  quantity: number;
  price: number;
  discountType: "rupiah" | "percent";
  discount: number;
};
export type Method = "pickup" | "free" | "gosend";
export type OrderStatus =
  | "draft"
  | "awaiting"
  | "expired"
  | "reconcile"
  | "paid"
  | "ready"
  | "sent"
  | "completed"
  | "cancelled";
export type Snapshot = {
  credited?: number;
  balanceDue?: number;
  number: string;
  issuedAt: string;
  expiresAt: string;
  lines: Line[];
  shipping: number;
  customer: string;
  address: string;
  method: Method;
  total: number;
};
export type Order = {
  id: string;
  number: string;
  customer: string;
  phone: string;
  status: OrderStatus;
  lines: Line[];
  method: Method;
  distance: number;
  shipping: number;
  address: string;
  notes: string;
  createdAt: string;
  expiresAt: string;
  paidAt: string;
  verifiedAt: string;
  schedule: string;
  refunds: {
    amount: number;
    reason: string;
    at: string;
    returns: { skuId: string; quantity: number }[];
  }[];
  stockDeducted?: boolean;
  revisions: Snapshot[];
  payments?: { amount: number; receivedAt: string; verifiedAt: string }[];
  problem?: string;
};
export type ServicePrice = {
  id: string;
  name: string;
  spec: string;
  unit: string;
  price: number;
  published: boolean;
};
export type Settings = {
  name: string;
  wa: string;
  address: string;
  mapUrl: string;
  hours: string;
  openDays: number[];
  holidays: string[];
  payment: string;
};
export type Account = { id: string; name: string; role: Role; active: boolean };
export type DemoState = {
  version: number;
  products: Product[];
  categories: string[];
  services: ServicePrice[];
  promos: Promo[];
  orders: Order[];
  settings: Settings;
  accounts: Account[];
  audit: { id: string; at: string; actor: string; action: string }[];
};
export type CatalogQuery = {
  q?: string;
  category?: string;
  availability?: string;
  sort?: string;
  page?: number;
};
export type CartItem = { skuId: string; quantity: number; price: number };
