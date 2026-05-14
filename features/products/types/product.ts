export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category_name: string;
}

export interface ProductDetail {
  id: number;
  name: string;
  price: string;
  description: string | null;
  image: string | null;
  category_name: string;
  category: number;
  is_available: boolean;
  min_temp: number;
  max_temp: number;
  min_ph: number;
  max_ph: number;
  max_clay: number;
  min_humidity: number;
  max_humidity: number;
  total_stock: number;
  location: unknown;
  sub_images: string[];
  stock_detail: { branch_name: string; quantity: number }[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
