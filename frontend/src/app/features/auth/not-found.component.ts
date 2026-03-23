import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="min-height:100vh; background:#0f172a; display:flex; align-items:center; justify-content:center; padding:20px;">
      <div style="text-align:center;" class="animate-fade-in">
        <div style="font-size:100px; margin-bottom:16px; opacity:0.3;">🔍</div>
        <h1 style="font-size:80px; font-weight:900; margin:0; line-height:1;" class="gradient-text">404</h1>
        <h2 style="font-size:22px; font-weight:700; color:#e2e8f0; margin:16px 0 8px;">Page Not Found</h2>
        <p style="color:#64748b; font-size:15px; margin:0 0 32px;">The page you're looking for doesn't exist or has been moved.</p>
        <a routerLink="/dashboard" class="btn-primary" style="font-size:15px; padding:12px 28px;">🏠 Back to Dashboard</a>
      </div>
    </div>
  `
})
export class NotFoundComponent {}
