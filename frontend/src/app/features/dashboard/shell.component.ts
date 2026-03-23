import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive],
  template: `
    <div style="display:flex; min-height:100vh; background:#0f172a;">

      <!-- Sidebar -->
      <aside [style.width]="sidebarOpen() ? '256px' : '72px'"
        style="background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%); border-right:1px solid rgba(99,102,241,0.15); display:flex; flex-direction:column; transition: width 0.3s ease; flex-shrink:0; position:sticky; top:0; height:100vh; overflow:hidden;">

        <!-- Logo -->
        <div style="padding:20px 16px; border-bottom:1px solid rgba(99,102,241,0.12); display:flex; align-items:center; gap:12px; min-height:72px;">
          <div style="width:40px; height:40px; border-radius:12px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; box-shadow:0 4px 12px rgba(99,102,241,0.4);">
            🛒
          </div>
          @if (sidebarOpen()) {
            <div style="overflow:hidden;">
              <div style="font-weight:800; font-size:15px; color:#e2e8f0; white-space:nowrap;" class="gradient-text">MicroShop</div>
              <div style="font-size:11px; color:#475569; white-space:nowrap;">Admin Panel</div>
            </div>
          }
        </div>

        <!-- Navigation -->
        <nav style="flex:1; padding:16px 10px; display:flex; flex-direction:column; gap:4px; overflow-y:auto;">
          @for (item of navItems; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" class="nav-link"
              [title]="!sidebarOpen() ? item.label : ''"
              style="position:relative;">
              <span style="font-size:18px; flex-shrink:0;">{{ item.icon }}</span>
              @if (sidebarOpen()) {
                <span style="white-space:nowrap;">{{ item.label }}</span>
                @if (item.label === 'Cart' && cartCount() > 0) {
                  <span style="margin-left:auto; background:#6366f1; color:white; border-radius:20px; padding:2px 8px; font-size:11px; font-weight:700;">{{ cartCount() }}</span>
                }
              } @else {
                @if (item.label === 'Cart' && cartCount() > 0) {
                  <span style="position:absolute; top:6px; right:6px; background:#ef4444; color:white; border-radius:50%; width:16px; height:16px; font-size:9px; font-weight:700; display:flex; align-items:center; justify-content:center;">{{ cartCount() }}</span>
                }
              }
            </a>
          }
        </nav>

        <!-- User section -->
        <div style="padding:16px 10px; border-top:1px solid rgba(99,102,241,0.12);">
          @if (sidebarOpen()) {
            <div style="padding:12px; background:rgba(99,102,241,0.08); border-radius:12px; margin-bottom:8px; display:flex; align-items:center; gap:10px;">
              <div style="width:34px; height:34px; border-radius:50%; background: linear-gradient(135deg, #6366f1, #ec4899); display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0;">
                👤
              </div>
              <div>
                <div style="font-size:13px; font-weight:600; color:#e2e8f0;">{{ username$ | async }}</div>
                <div style="font-size:11px; color:#10b981;">● Online</div>
              </div>
            </div>
          }
          <button (click)="logout()" class="nav-link" style="width:100%; text-align:left; background:none; border:none; color:#ef4444;" [title]="!sidebarOpen() ? 'Logout' : ''">
            <span style="font-size:18px;">🚪</span>
            @if (sidebarOpen()) { <span>Logout</span> }
          </button>
        </div>
      </aside>

      <!-- Main -->
      <div style="flex:1; display:flex; flex-direction:column; min-width:0;">
        
        <!-- Top bar -->
        <header style="height:64px; background:rgba(30,41,59,0.8); backdrop-filter:blur(10px); border-bottom:1px solid rgba(99,102,241,0.12); display:flex; align-items:center; padding:0 24px; gap:16px; position:sticky; top:0; z-index:100;">
          <button (click)="sidebarOpen.set(!sidebarOpen())"
            style="background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); border-radius:8px; width:36px; height:36px; cursor:pointer; color:#a5b4fc; font-size:16px; display:flex; align-items:center; justify-content:center; transition:all 0.2s;">
            {{ sidebarOpen() ? '☰' : '→' }}
          </button>
          <div style="flex:1;"></div>
          <div style="display:flex; align-items:center; gap:8px; color:#64748b; font-size:13px;">
            <span>🟢</span>
            <span>API Gateway: localhost:8080</span>
          </div>
        </header>

        <!-- Page content -->
        <main style="flex:1; padding:28px 32px; overflow-auto;">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class ShellComponent {
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  username$ = this.authService.username$;
  sidebarOpen = signal(true);

  cartCount = signal(0);

  constructor() {
    this.cartService.cart$.subscribe(items => {
      this.cartCount.set(items.reduce((s, i) => s + i.quantity, 0));
    });
  }

  navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/products', label: 'Products', icon: '📦' },
    { path: '/orders', label: 'Orders', icon: '📋' },
    { path: '/cart', label: 'Cart', icon: '🛒' },
  ];

  logout() { this.authService.logout(); }
}
