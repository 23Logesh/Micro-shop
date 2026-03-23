import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { forkJoin, catchError, of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div style="margin-bottom:28px;">
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:6px;">
          <span style="font-size:28px;">📊</span>
          <h1 class="page-title">Dashboard</h1>
        </div>
        <p style="color:#64748b; font-size:14px;">Welcome back, <strong style="color:#a5b4fc;">{{ username$ | async }}</strong>! Here's your overview.</p>
      </div>

      <!-- Stats Cards -->
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:20px; margin-bottom:32px;">
        
        <div class="stat-card" style="border-top:3px solid #6366f1;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:0.06em; font-weight:600; margin-bottom:8px;">Total Products</div>
              @if (loading()) {
                <div class="skeleton" style="height:36px; width:60px;"></div>
              } @else {
                <div style="font-size:36px; font-weight:800; color:#e2e8f0;">{{ productCount() }}</div>
              }
            </div>
            <div style="width:52px; height:52px; border-radius:14px; background: rgba(99,102,241,0.12); display:flex; align-items:center; justify-content:center; font-size:24px;">📦</div>
          </div>
          <a routerLink="/products" style="margin-top:16px; font-size:12px; color:#6366f1; text-decoration:none; display:flex; align-items:center; gap:4px; font-weight:600;">
            Manage Products →
          </a>
        </div>

        <div class="stat-card" style="border-top:3px solid #10b981;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:0.06em; font-weight:600; margin-bottom:8px;">Total Orders</div>
              @if (loading()) {
                <div class="skeleton" style="height:36px; width:60px;"></div>
              } @else {
                <div style="font-size:36px; font-weight:800; color:#e2e8f0;">{{ orderCount() }}</div>
              }
            </div>
            <div style="width:52px; height:52px; border-radius:14px; background: rgba(16,185,129,0.12); display:flex; align-items:center; justify-content:center; font-size:24px;">📋</div>
          </div>
          <a routerLink="/orders" style="margin-top:16px; font-size:12px; color:#10b981; text-decoration:none; display:flex; align-items:center; gap:4px; font-weight:600;">
            View Orders →
          </a>
        </div>

        <div class="stat-card" style="border-top:3px solid #ec4899;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:0.06em; font-weight:600; margin-bottom:8px;">Cart Items</div>
              <div style="font-size:36px; font-weight:800; color:#e2e8f0;">{{ cartCount() }}</div>
            </div>
            <div style="width:52px; height:52px; border-radius:14px; background: rgba(236,72,153,0.12); display:flex; align-items:center; justify-content:center; font-size:24px;">🛒</div>
          </div>
          <a routerLink="/cart" style="margin-top:16px; font-size:12px; color:#ec4899; text-decoration:none; display:flex; align-items:center; gap:4px; font-weight:600;">
            View Cart →
          </a>
        </div>

        <div class="stat-card" style="border-top:3px solid #f59e0b;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:0.06em; font-weight:600; margin-bottom:8px;">Revenue (Orders)</div>
              @if (loading()) {
                <div class="skeleton" style="height:36px; width:100px;"></div>
              } @else {
                <div style="font-size:28px; font-weight:800; color:#e2e8f0;">₹{{ totalRevenue() | number:'1.0-0' }}</div>
              }
            </div>
            <div style="width:52px; height:52px; border-radius:14px; background: rgba(245,158,11,0.12); display:flex; align-items:center; justify-content:center; font-size:24px;">💰</div>
          </div>
          <div style="margin-top:16px; font-size:12px; color:#f59e0b; font-weight:600;">
            Across all orders
          </div>
        </div>
      </div>

      <!-- Microservices Status -->
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:32px;">
        
        <!-- Services Status -->
        <div class="glass-card" style="padding:24px;">
          <h3 style="font-size:15px; font-weight:700; color:#e2e8f0; margin:0 0 20px; display:flex; align-items:center; gap:8px;">
            🏗️ Microservices Architecture
          </h3>
          @for (svc of services; track svc.name) {
            <div style="display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid rgba(99,102,241,0.08);">
              <div style="width:8px; height:8px; border-radius:50%; background:#10b981; box-shadow:0 0 6px rgba(16,185,129,0.6);"></div>
              <div style="flex:1;">
                <div style="font-size:13px; font-weight:600; color:#e2e8f0;">{{ svc.name }}</div>
                <div style="font-size:11px; color:#475569;">localhost:{{ svc.port }}</div>
              </div>
              <span class="badge badge-success">Running</span>
            </div>
          }
        </div>

        <!-- Quick Actions -->
        <div class="glass-card" style="padding:24px;">
          <h3 style="font-size:15px; font-weight:700; color:#e2e8f0; margin:0 0 20px; display:flex; align-items:center; gap:8px;">
            ⚡ Quick Actions
          </h3>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <a routerLink="/products" style="display:flex; align-items:center; gap:12px; padding:14px; background:rgba(99,102,241,0.08); border:1px solid rgba(99,102,241,0.15); border-radius:12px; text-decoration:none; transition:all 0.2s;" class="quick-action">
              <span style="font-size:22px;">➕</span>
              <div>
                <div style="font-size:13px; font-weight:600; color:#e2e8f0;">Add New Product</div>
                <div style="font-size:11px; color:#64748b;">Create a product in the catalog</div>
              </div>
            </a>
            <a routerLink="/cart" style="display:flex; align-items:center; gap:12px; padding:14px; background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.15); border-radius:12px; text-decoration:none; transition:all 0.2s;">
              <span style="font-size:22px;">🛍️</span>
              <div>
                <div style="font-size:13px; font-weight:600; color:#e2e8f0;">Place an Order</div>
                <div style="font-size:11px; color:#64748b;">Add products to cart and checkout</div>
              </div>
            </a>
            <a routerLink="/orders" style="display:flex; align-items:center; gap:12px; padding:14px; background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.15); border-radius:12px; text-decoration:none; transition:all 0.2s;">
              <span style="font-size:22px;">📜</span>
              <div>
                <div style="font-size:13px; font-weight:600; color:#e2e8f0;">View Order History</div>
                <div style="font-size:11px; color:#64748b;">All past & current orders</div>
              </div>
            </a>
          </div>
        </div>
      </div>

      <!-- Learning Curriculum Tracker -->
      <div class="glass-card" style="padding:24px;">
        <h3 style="font-size:15px; font-weight:700; color:#e2e8f0; margin:0 0 20px; display:flex; align-items:center; gap:8px;">
          🎓 Angular Learning Curriculum (10 Days)
        </h3>
        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap:12px;">
          @for (day of curriculum; track day.day) {
            <div style="padding:14px; border-radius:12px; border:1px solid rgba(99,102,241,0.15); background:rgba(99,102,241,0.04); position:relative; overflow:hidden;">
              <div style="position:absolute; top:0; left:0; height:3px; width:100%; background: linear-gradient(90deg, #6366f1, #8b5cf6);"></div>
              <div style="font-size:11px; color:#6366f1; font-weight:700; margin-bottom:4px;">DAY {{ day.day }}</div>
              <div style="font-size:13px; font-weight:600; color:#e2e8f0; margin-bottom:4px;">{{ day.topic }}</div>
              <div style="font-size:11px; color:#64748b;">{{ day.desc }}</div>
              <span class="badge badge-success" style="margin-top:8px;">✓ Covered</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`.quick-action:hover { background: rgba(99,102,241,0.12) !important; transform: translateY(-1px); }`]
})
export class DashboardComponent implements OnInit {
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);

  username$ = this.authService.username$;
  loading = signal(true);
  productCount = signal(0);
  orderCount = signal(0);
  cartCount = signal(0);
  totalRevenue = signal(0);

  services = [
    { name: 'Eureka Server', port: 8761 },
    { name: 'API Gateway', port: 8080 },
    { name: 'Auth Service', port: 8083 },
    { name: 'Product Service', port: 8081 },
    { name: 'Order Service', port: 8082 },
  ];

  curriculum = [
    { day: 1, topic: 'TypeScript & Setup', desc: 'Types, Interfaces, Classes, Angular CLI' },
    { day: 2, topic: 'Components & Binding', desc: 'Interpolation, ngModel, directives' },
    { day: 3, topic: 'Component Communication', desc: '@Input, @Output, EventEmitter' },
    { day: 4, topic: 'Services & DI', desc: 'Injectable services, singleton pattern' },
    { day: 5, topic: 'HTTP & Observables', desc: 'HttpClient, GET/POST, subscribe' },
    { day: 6, topic: 'Routing', desc: 'RouterModule, params, guards, 404' },
    { day: 7, topic: 'Reactive Forms', desc: 'FormBuilder, validators, errors' },
    { day: 8, topic: 'Full CRUD', desc: 'PUT/DELETE, dashboard, form reuse' },
    { day: 9, topic: 'Auth & Guards', desc: 'JWT, CanActivate, protected routes' },
    { day: 10, topic: 'State & Final', desc: 'BehaviorSubject, RxJS, mini e-commerce' },
  ];

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartCount.set(items.reduce((s, i) => s + i.quantity, 0));
    });

    forkJoin({
      products: this.productService.getAll().pipe(catchError(() => of([]))),
      orders: this.orderService.getAll().pipe(catchError(() => of([])))
    }).subscribe(({ products, orders }) => {
      this.productCount.set(products.length);
      this.orderCount.set(orders.length);
      this.totalRevenue.set(orders.reduce((s, o) => s + (o.totalPrice || 0), 0));
      this.loading.set(false);
    });
  }
}
