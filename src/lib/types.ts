export type Category = {
  id: string;
  parent_id?: string | null;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image_url?: string | null;
  accent_color: string;
  sort_order: number;
  is_active: boolean;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  label: string;
  sku?: string | null;
  attributes: Record<string, string>;
  price: number;
  mrp: number;
  stock: number;
  image_url?: string | null;
};

export type Product = {
  id: string;
  category_id: string;
  category_slug?: string;
  category_name?: string;
  brand: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  mrp: number;
  gst_rate: number;
  stock: number;
  rating: number;
  review_count: number;
  images: string[];
  highlights: string[];
  specs: Record<string, string>;
  tags: string[];
  is_featured: boolean;
  is_deal: boolean;
  is_active: boolean;
  variants?: ProductVariant[];
  created_at?: string;
};

export type Review = {
  id: string;
  product_id: string;
  user_id?: string;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
};

export type Coupon = {
  id: string;
  code: string;
  description: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_amount: number;
  max_discount_amount?: number | null;
  usage_limit?: number | null;
  used_count: number;
  expires_at?: string | null;
  is_active: boolean;
};

export type CartItem = {
  key: string; // productId + "::" + (variantId || "default")
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  slug: string;
  title: string;
  brand: string;
  image: string;
  price: number;
  mrp: number;
  stock: number;
  quantity: number;
};

export type ShippingAddress = {
  id?: string;
  label?: string;
  full_name: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  is_default?: boolean;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type OrderItemSnapshot = {
  product_id: string;
  variant_id?: string | null;
  title: string;
  variant_label?: string | null;
  image_url: string;
  quantity: number;
  unit_price: number;
  mrp: number;
  line_total: number;
};

export type Order = {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total_amount: number;
  coupon_code?: string | null;
  payment_method: "razorpay" | "cod";
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  tracking_number?: string | null;
  created_at: string;
};
