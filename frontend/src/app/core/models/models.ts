// Auth models
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface DecodedToken {
  sub: string;
  exp: number;
  iat: number;
}

// Product models
export interface Product {
  id?: number;
  name: string;
  price: number;
}

// Order models
export interface OrderItem {
  id?: number;
  productId: number;
  quantity: number;
  price?: number;
}

export interface Order {
  id?: number;
  totalPrice: number;
  items: OrderItem[];
}

export interface OrderRequestDTO {
  items: { productId: number; quantity: number }[];
}

// Cart model (frontend-only)
export interface CartItem {
  product: Product;
  quantity: number;
}

// Toast model
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
