import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem, Product } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  get cartItems(): CartItem[] {
    return this.cartSubject.value;
  }

  get totalItems(): number {
    return this.cartItems.reduce((sum, i) => sum + i.quantity, 0);
  }

  get totalPrice(): number {
    return this.cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  }

  addToCart(product: Product) {
    const current = [...this.cartSubject.value];
    const idx = current.findIndex(i => i.product.id === product.id);
    if (idx > -1) {
      current[idx] = { ...current[idx], quantity: current[idx].quantity + 1 };
    } else {
      current.push({ product, quantity: 1 });
    }
    this.cartSubject.next(current);
  }

  removeFromCart(productId: number) {
    this.cartSubject.next(this.cartSubject.value.filter(i => i.product.id !== productId));
  }

  updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) { this.removeFromCart(productId); return; }
    const current = this.cartSubject.value.map(i =>
      i.product.id === productId ? { ...i, quantity } : i
    );
    this.cartSubject.next(current);
  }

  clearCart() {
    this.cartSubject.next([]);
  }
}
