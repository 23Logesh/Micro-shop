import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div style="min-height:100vh; background: linear-gradient(135deg, #0f172a 0%, #1a1040 50%, #0f172a 100%); display:flex; align-items:center; justify-content:center; padding:16px; position:relative; overflow:hidden;">
      
      <!-- Animated background orbs -->
      <div style="position:absolute; width:400px; height:400px; border-radius:50%; background: radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%); top:-100px; left:-100px; pointer-events:none;"></div>
      <div style="position:absolute; width:300px; height:300px; border-radius:50%; background: radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%); bottom:-50px; right:-50px; pointer-events:none;"></div>
      <div style="position:absolute; width:200px; height:200px; border-radius:50%; background: radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%); top:50%; left:60%; pointer-events:none;"></div>

      <div style="width:100%; max-width:440px; position:relative; z-index:1;" class="animate-fade-in">
        
        <!-- Logo/Header -->
        <div style="text-align:center; margin-bottom:40px;">
          <div style="width:72px; height:72px; border-radius:20px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display:flex; align-items:center; justify-content:center; margin:0 auto 20px; font-size:32px; box-shadow: 0 8px 24px rgba(99,102,241,0.4);">
            🛒
          </div>
          <h1 style="font-size:28px; font-weight:800; margin:0 0 8px;" class="gradient-text">MicroShop Admin</h1>
          <p style="color:#64748b; font-size:14px; margin:0;">Sign in to manage your microservice platform</p>
        </div>

        <!-- Login Card -->
        <div class="glass-card" style="padding:36px;">
          <h2 style="font-size:18px; font-weight:700; color:#e2e8f0; margin:0 0 28px;">Welcome back 👋</h2>
          
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
            
            <!-- Username -->
            <div style="margin-bottom:20px;">
              <label class="form-label">Username</label>
              <div style="position:relative;">
                <span style="position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#475569; font-size:16px;">👤</span>
                <input
                  type="text"
                  formControlName="username"
                  class="input-field"
                  style="padding-left:42px;"
                  placeholder="Enter username"
                  autocomplete="username"
                >
              </div>
              @if (loginForm.get('username')?.invalid && loginForm.get('username')?.touched) {
                <div class="error-text">⚠ Username is required</div>
              }
            </div>

            <!-- Password -->
            <div style="margin-bottom:28px;">
              <label class="form-label">Password</label>
              <div style="position:relative;">
                <span style="position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#475569; font-size:16px;">🔒</span>
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  class="input-field"
                  style="padding-left:42px; padding-right:46px;"
                  placeholder="Enter password"
                  autocomplete="current-password"
                >
                <button type="button" (click)="showPassword = !showPassword"
                  style="position:absolute; right:14px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:#64748b; font-size:16px; padding:0;">
                  {{ showPassword ? '🙈' : '👁' }}
                </button>
              </div>
              @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
                <div class="error-text">⚠ Password is required</div>
              }
            </div>

            <!-- Hint -->
            <div style="background: rgba(99,102,241,0.08); border: 1px solid rgba(99,102,241,0.2); border-radius:10px; padding:12px 16px; margin-bottom:24px; font-size:13px; color:#a5b4fc;">
              💡 Demo credentials: <strong>admin / admin</strong>
            </div>

            <!-- Submit -->
            <button type="submit" class="btn-primary" style="width:100%; justify-content:center; padding:14px; font-size:15px;" [disabled]="isLoading">
              @if (isLoading) {
                <span class="spinner" style="width:18px; height:18px; border-width:2px;"></span>
                <span>Signing in...</span>
              } @else {
                <span>Sign In</span>
                <span>→</span>
              }
            </button>
          </form>

          <!-- Error message -->
          @if (errorMessage) {
            <div style="margin-top:16px; padding:12px 16px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius:10px; color:#fca5a5; font-size:13px; display:flex; align-items:center; gap:8px;">
              ✕ {{ errorMessage }}
            </div>
          }
        </div>

        <!-- Footer -->
        <p style="text-align:center; margin-top:24px; color:#334155; font-size:12px;">
          Angular 20 · Spring Boot Microservices · JWT Auth
        </p>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  private returnUrl = '/dashboard';

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    if (this.authService.isLoggedIn()) {
      this.router.navigate([this.returnUrl]);
    }
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.toast.success('Welcome back! Login successful 🎉');
        this.router.navigate([this.returnUrl]);
      },
      error: (err: Error) => {
        this.errorMessage = err.message || 'Login failed. Check credentials.';
        this.isLoading = false;
      }
    });
  }
}
