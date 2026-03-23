import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { Order } from '../../core/models/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="animate-fade-in">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:28px; flex-wrap:wrap; gap:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <span style="font-size:26px;">📋</span>
            <h1 class="page-title">Orders</h1>
          </div>
          <p style="color:#64748b; font-size:13px; margin:0;">Manage and track all orders</p>
        </div>
        <div style="display:flex; gap:10px;">
          <button class="btn-secondary" (click)="loadOrders()">🔄 Refresh</button>
          <a routerLink="/cart" class="btn-primary">🛒 New Order</a>
        </div>
      </div>

      @if (!loading() && orders().length > 0) {
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:14px; margin-bottom:24px;">
          <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.2); border-radius:14px; padding:16px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:6px;">Total Orders</div>
            <div style="font-size:28px; font-weight:800; color:#34d399;">{{ orders().length }}</div>
          </div>
          <div style="background:rgba(99,102,241,0.08); border:1px solid rgba(99,102,241,0.2); border-radius:14px; padding:16px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:6px;">Total Revenue</div>
            <div style="font-size:20px; font-weight:800; color:#a5b4fc;">₹{{ totalRevenue() | number:'1.0-0' }}</div>
          </div>
          <div style="background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.2); border-radius:14px; padding:16px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:6px;">Avg Order Value</div>
            <div style="font-size:20px; font-weight:800; color:#fbbf24;">₹{{ avgOrderValue() | number:'1.0-0' }}</div>
          </div>
          <div style="background:rgba(236,72,153,0.08); border:1px solid rgba(236,72,153,0.2); border-radius:14px; padding:16px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:6px;">Total Items</div>
            <div style="font-size:28px; font-weight:800; color:#f472b6;">{{ totalItemsCount() }}</div>
          </div>
        </div>
      }

      <div class="glass-card" style="overflow:hidden;">
        @if (loading()) {
          <div style="padding:40px; text-align:center;">
            <div class="spinner" style="width:36px; height:36px; margin:0 auto 12px;"></div>
            <div style="color:#64748b; font-size:14px;">Loading orders...</div>
          </div>
        } @else if (orders().length === 0) {
          <div class="empty-state">
            <div class="empty-state-icon">📋</div>
            <div style="font-size:16px; font-weight:600; color:#475569; margin-bottom:8px;">No orders yet</div>
            <div style="font-size:13px; margin-bottom:20px;">Go to the cart and place your first order</div>
            <a routerLink="/cart" class="btn-primary">🛒 Go to Cart</a>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Items</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (order of orders(); track order.id) {
                <tr class="animate-fade-in">
                  <td><span class="badge badge-info">#{{ order.id }}</span></td>
                  <td>
                    <div style="display:flex; flex-direction:column; gap:4px;">
                      @for (item of (order.items || []).slice(0, 2); track item.id) {
                        <div style="font-size:12px; color:#94a3b8;">📦 Product #{{ item.productId }} × {{ item.quantity }}@if (item.price) { <span style="color:#10b981;"> ₹{{ item.price }}</span> }</div>
                      }
                      @if ((order.items || []).length > 2) {
                        <div style="font-size:11px; color:#475569;">+{{ (order.items || []).length - 2 }} more</div>
                      }
                    </div>
                  </td>
                  <td><span style="font-weight:700; color:#10b981; font-size:15px;">₹{{ order.totalPrice | number:'1.2-2' }}</span></td>
                  <td><span class="badge badge-success">✓ Completed</span></td>
                  <td>
                    <div style="display:flex; gap:8px;">
                      <button class="btn-secondary" (click)="viewOrder(order)">👁 View</button>
                      <button class="btn-danger" (click)="askDeleteOrder(order)" [disabled]="deleting() === order.id">
                        @if (deleting() === order.id) {
                          <span class="spinner" style="width:14px; height:14px; border-width:2px;"></span>
                        } @else { 🗑️ }
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>

    @if (selectedOrder()) {
      <div class="modal-overlay" (click)="selectedOrder.set(null)">
        <div class="modal-box" style="max-width:520px;" (click)="$event.stopPropagation()">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <div>
              <h2 style="font-size:18px; font-weight:700; color:#e2e8f0; margin:0 0 4px;">Order #{{ selectedOrder()?.id }}</h2>
              <span class="badge badge-success">✓ Completed</span>
            </div>
            <button (click)="selectedOrder.set(null)" style="background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.2); color:#f87171; width:32px; height:32px; border-radius:8px; cursor:pointer;">✕</button>
          </div>
          <div style="background:rgba(15,23,42,0.5); border-radius:12px; padding:16px; margin-bottom:20px;">
            <div style="font-size:12px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:12px;">Order Items</div>
            @for (item of selectedOrder()?.items || []; track item.id) {
              <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid rgba(99,102,241,0.08);">
                <div style="display:flex; align-items:center; gap:10px;">
                  <div style="width:32px; height:32px; border-radius:8px; background:rgba(99,102,241,0.1); display:flex; align-items:center; justify-content:center;">📦</div>
                  <div>
                    <div style="font-size:13px; font-weight:600; color:#e2e8f0;">Product #{{ item.productId }}</div>
                    <div style="font-size:11px; color:#64748b;">Qty: {{ item.quantity }}</div>
                  </div>
                </div>
                @if (item.price) { <span style="font-weight:700; color:#10b981;">₹{{ item.price }}</span> }
              </div>
            }
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px; background:rgba(16,185,129,0.06); border-radius:12px; border:1px solid rgba(16,185,129,0.2);">
            <span style="font-weight:600; color:#94a3b8;">Total Amount</span>
            <span style="font-size:22px; font-weight:800; color:#10b981;">₹{{ selectedOrder()?.totalPrice | number:'1.2-2' }}</span>
          </div>
          <button class="btn-secondary" style="width:100%; margin-top:16px;" (click)="selectedOrder.set(null)">Close</button>
        </div>
      </div>
    }

    @if (confirmDeleteOrder()) {
      <div class="modal-overlay" (click)="confirmDeleteOrder.set(null)">
        <div class="modal-box" style="max-width:360px;" (click)="$event.stopPropagation()">
          <div style="text-align:center; margin-bottom:24px;">
            <div style="font-size:52px; margin-bottom:12px;">⚠️</div>
            <h2 style="font-size:18px; font-weight:700; color:#e2e8f0; margin:0 0 8px;">Delete Order?</h2>
            <p style="font-size:14px; color:#94a3b8; margin:0;">Delete Order #{{ confirmDeleteOrder()?.id }}? This cannot be undone.</p>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn-secondary" (click)="confirmDeleteOrder.set(null)" style="flex:1;">Cancel</button>
            <button class="btn-danger" (click)="confirmDeleteAction()" style="flex:1;">🗑️ Delete</button>
          </div>
        </div>
      </div>
    }
  `
})
export class OrdersComponent implements OnInit {
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  orders = signal<Order[]>([]);
  loading = signal(true);
  deleting = signal<number | null>(null);
  selectedOrder = signal<Order | null>(null);
  confirmDeleteOrder = signal<Order | null>(null);

  totalRevenue = computed(() => this.orders().reduce((s, o) => s + (o.totalPrice || 0), 0));
  avgOrderValue = computed(() => this.orders().length ? this.totalRevenue() / this.orders().length : 0);
  totalItemsCount = computed(() => this.orders().reduce((s, o) => s + (o.items?.length || 0), 0));

  ngOnInit() { this.loadOrders(); }

  loadOrders() {
    this.loading.set(true);
    this.orderService.getAll().subscribe({
      next: orders => { this.orders.set(orders); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.error('Failed to load orders. Is the backend running?'); }
    });
  }

  viewOrder(order: Order) { this.selectedOrder.set(order); }
  askDeleteOrder(order: Order) { this.confirmDeleteOrder.set(order); }

  confirmDeleteAction() {
    const order = this.confirmDeleteOrder();
    if (!order) return;
    this.deleting.set(order.id!);
    this.confirmDeleteOrder.set(null);
    this.orderService.delete(order.id!).subscribe({
      next: () => { this.toast.success(`Order #${order.id} deleted`); this.loadOrders(); this.deleting.set(null); },
      error: (err: Error) => { this.toast.error(err.message); this.deleting.set(null); }
    });
  }
}
