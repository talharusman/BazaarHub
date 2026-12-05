// The three kinds of user
export type Role = "buyer" | "seller" | "admin";

// A logged-in user, as sent by the backend
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  approved: boolean;
};

// The answer of /auth/login and /auth/signup
export type AuthResponse = {
  token: string;
  user: User;
};

// One choice inside an option group, for example "King 5FT" with +125
export type OptionValue = {
  label: string;
  priceDelta: number;
  hex: string; // only used by "swatch" groups (colours)
  imageUrl: string; // optional picture for this choice
};

// A group of choices, for example "Size" or "Colour"
export type OptionGroup = {
  name: string;
  type: "swatch" | "select";
  values: OptionValue[];
};

// An optional extra with its own price, for example "Professional Assembly"
export type Addon = {
  name: string;
  price: number;
};

// The fields a seller fills in the product form
export type ProductData = {
  title: string;
  description: string;
  basePrice: number;
  compareAtPrice: number;
  category: string;
  images: string[];
  optionGroups: OptionGroup[];
  addons: Addon[];
};

// A product as saved in the database (the form fields plus id and status)
export type Product = ProductData & {
  _id: string;
  seller: string;
  status: "pending" | "approved" | "hidden";
  fromPrice?: number; // lowest possible price, added by the backend in the product list
};

// The values shown in the filter dropdowns (sent by /products/filters)
export type Filters = {
  categories: string[];
  colours: string[];
  sizes: string[];
};

// The choices a buyer made, for example { Colour: "Cream Naples", Size: "Double 4FT6" }
export type SelectedOptions = Record<string, string>;

// One line in the cart (the product comes with its title and pictures)
export type CartItem = {
  _id: string;
  product: { _id: string; title: string; images: string[] };
  selectedOptions: SelectedOptions;
  assembly: boolean;
  unitPrice: number;
  qty: number;
};

// The buyer's cart
export type Cart = {
  items: CartItem[];
};

// The steps of an order (the seller moves it forward)
export type OrderStatus = "New" | "Confirmed" | "Shipped" | "Delivered";

// Where the order must be sent
export type ShippingAddress = {
  fullName: string;
  address: string;
  city: string;
  postcode: string;
  phone: string;
};

// One line of an order (title and options are copied from the product)
export type OrderItem = {
  // The buyer orders route sends the pictures too; null if the product was deleted
  product: string | { _id: string; images: string[] } | null;
  title: string;
  selectedOptions: SelectedOptions;
  assembly: boolean;
  unitPrice: number;
  qty: number;
};

// An order: one buyer, one seller
export type Order = {
  _id: string;
  buyer: string;
  seller: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  createdAt: string;
};

// A seller as shown in the admin table
export type SellerRow = {
  _id: string;
  name: string;
  email: string;
  approved: boolean;
};

// A product as shown in the admin table (the seller's name comes with it)
export type AdminProduct = {
  _id: string;
  title: string;
  basePrice: number;
  compareAtPrice: number;
  category: string;
  images: string[];
  status: "pending" | "approved" | "hidden";
  seller: { name: string; email: string } | null;
};

// One buyer in the admin portal
export type BuyerRow = {
  _id: string;
  name: string;
  email: string;
};

// One order in the admin portal: buyer and seller come with their names (null if the account is gone)
export type AdminOrder = {
  _id: string;
  buyer: { name: string; email: string } | null;
  seller: { name: string; email: string } | null;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
};
