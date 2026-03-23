import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { CartItem } from '../../core/models/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="animate-fade-in">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:28px; flex-wrap:wrap; gap:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <span style="font-size:26px;">🛒</span>
            <h1 class="page-title">Shopping Cart</h1>
          </div>
          <p style="color:#64748b; font-size:13px; margin:0;">Review items and place your order</p>
        </div>
        <a routerLink="/products" class="btn-secondary">📦 Browse Products</a>
      </div>

      @if (cartItems().length === 0) {
        <div class="glass-card" style="padding:60px; text-align:center;">
          <div style="font-size:72px; margin-bottom:16px; opacity:0.4;">🛒</div>
          <div style="font-size:18px; font-weight:600; color:#475569; margin-bottom:8px;">Your cart is empty</div>
          <div style="font-size:13px; color:#334155; margin-bottom:24px;">Add products from the product catalog to get started</div>
          <a routerLink="/products" class="btn-primary">📦 Browse Products</a>
        </div>
      } @else {
        <div style="display:grid; grid-template-columns: 1fr 340px; gap:24px; align-items:start;">
          <div class="glass-card" style="overflow:hidden;">
            <div style="padding:16px 20px; border-bottom:1px solid rgba(99,102,241,0.1); display:flex; justify-content:space-between; align-items:center;">
              <span style="font-weight:600; color:#e2e8f0; font-size:14px;">{{ cartItems().length }} item(s) in cart</span>
              <button class="btn-danger" (click)="clearCart()" style="font-size:12px; padding:6px 12px;">🗑️ Clear All</button>
            </div>

            @for (item of cartItems(); track item.product.id) {
              <div style="padding:16px 20px; border-bottom:1px solid rgba(99,102,241,0.08); display:flex; align-items:center; gap:16px;">
                <div style="width:48px; height:48px; border-radius:12px; background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15)); display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0;">
                  📦
                </div>
                <div style="flex:1; min-width:0;">
                  <div style="font-weight:600; color:#e2e8f0; font-size:14px; margin-bottom:2px;">{{ item.product.name }}</div>
                  <div style="font-size:13px; color:#10b981; font-weight:700;">₹{{ item.product.price | number:'1.2-2' }} each</div>
                </div>
                <div style="display:flex; align-items:center; gap:6px; background:rgba(15,23,42,0.5); border:1px solid rgba(99,102,241,0.2); border-radius:10px; padding:4px;">
                  <button (click)="updateQty(item, item.quantity - 1)" style="width:28px; height:28px; background:none; border:none; cursor:pointer; color:#a5b4fc; font-size:18px; display:flex; align-items:center; justify-content:center;">−</button>
                  <span style="width:28px; text-align:center; font-weight:700; color:#e2e8f0; font-size:14px;">{{ item.quantity }}</span>
                  <button (click)="updateQty(item, item.quantity + 1)" style="width:28px; height:28px; background:none; border:none; cursor:pointer; color:#a5b4fc; font-size:18px; display:flex; align-items:center; justify-content:center;">+</button>
                </div>
                <div style="min-width:90px; text-align:right;">
                  <div style="font-weight:700; color:#e2e8f0; font-size:15px;">₹{{ (item.product.price * item.quantity) | number:'1.2-2' }}</div>
                </div>
                <button (click)="removeItem(item)" style="background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.2); color:#f87171; width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:14px; flex-shrink:0;">✕</button>
              </div>
            }
          </div>

          <div class="glass-card" style="padding:24px; position:sticky; top:80px;">
            <h3 style="font-size:16px; font-weight:700; color:#e2e8f0; margin:0 0 20px;">Order Summary</h3>
            <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:20px;">
              @for (item of cartItems(); track item.product.id) {
                <div style="display:flex; justify-content:space-between; font-size:13px;">
                  <span style="color:#94a3b8;">{{ item.product.name }} × {{ item.quantity }}</span>
                  <span style="color:#e2e8f0; font-weight:500;">₹{{ (item.product.price * item.quantity) | number:'1.2-2' }}</span>
                </div>
              }
            </div>
            <div style="border-top:1px solid rgba(99,102,241,0.15); padding-top:16px; margin-bottom:24px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:15px; color:#94a3b8; font-weight:600;">Total</span>
                <span style="font-size:22px; font-weight:800; color:#10b981;">₹{{ totalPrice() | number:'1.2-2' }}</span>
              </div>
              <div style="font-size:11px; color:#475569; margin-top:4px; text-align:right;">{{ totalItemsCount() }} items</div>
            </div>
            <button class="btn-primary" style="width:100%; justify-content:center; padding:14px; font-size:15px;" (click)="placeOrder()" [disabled]="placingOrder()">
              @if (placingOrder()) {
                <span class="spinner" style="width:18px; height:18px; border-width:2px;"></span>
                <span>Placing Order...</span>
              } @else {
                <span>🛍️ Place Order</span>
              }
            </button>
            <div style="margin-top:12px; padding:10px; background:rgba(16,185,129,0.06); border-radius:8px; font-size:11px; color:#64748b; text-align:center;">
              🔒 Secured via JWT Authentication
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  cartItems = signal<CartItem[]>([]);
  totalPrice = signal(0);
  totalItemsCount = signal(0);
  placingOrder = signal(false);

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems.set(items);
      this.totalPrice.set(this.cartService.totalPrice);
      this.totalItemsCount.set(this.cartService.totalItems);
    });
  }

  updateQty(item: CartItem, qty: number) {
    this.cartService.updateQuantity(item.product.id!, qty);
  }

  removeItem(item: CartItem) {
    this.cartService.removeFromCart(item.product.id!);
    this.toast.info(`${item.product.name} removed from cart`);
  }

  clearCart() {
    this.cartService.clearCart();
    this.toast.info('Cart cleared');
  }

  placeOrder() {
    if (this.cartItems().length === 0) return;
    this.placingOrder.set(true);
    const orderRequest = {
      items: this.cartItems().map(i => ({ productId: i.product.id!, quantity: i.quantity }))
    };
    this.orderService.create(orderRequest).subscribe({
      next: (order) => {
        this.toast.success(`Order #${order.id} placed! Total: ₹${order.totalPrice} 🎉`);
        this.cartService.clearCart();
        this.placingOrder.set(false);
      },
      error: (err: Error) => {
        this.toast.error('Failed to place order: ' + err.message);
        this.placingOrder.set(false);
      }
    });
  }
}
