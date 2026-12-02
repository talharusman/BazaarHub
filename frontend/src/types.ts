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
