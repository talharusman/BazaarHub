// The three kinds of user
export type Role = "buyer" | "seller" | "admin";

// What we store inside the login token
export type TokenData = {
  id: string;
  role: Role;
};

// Admin controls this: new products start as "pending"
export type ProductStatus = "pending" | "approved" | "hidden";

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

// The choices a buyer made, for example { Colour: "Cream Naples", Size: "Double 4FT6" }
export type SelectedOptions = Record<string, string>;

// The steps of an order (the seller moves it forward)
export type OrderStatus = "New" | "Confirmed" | "Shipped" | "Delivered";

// Where the order must be sent (typed in the fake checkout)
export type ShippingAddress = {
  fullName: string;
  address: string;
  city: string;
  postcode: string;
  phone: string;
};
