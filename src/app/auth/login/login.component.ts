import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center p-4">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">QuickBill POS</h1>
          <p class="text-emerald-300 mt-1">Restaurant Management System</p>
        </div>

        <!-- Login Card -->
        <div class="bg-white rounded-2xl shadow-2xl p-8">
          <h2 class="text-2xl font-bold text-slate-800 mb-6">Sign In</h2>

          <div *ngIf="errorMsg" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {{ errorMsg }}
          </div>

          <form (ngSubmit)="onLogin()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Tenant Slug (optional)</label>
              <input [(ngModel)]="tenantSlug" name="tenantSlug" type="text" placeholder="e.g. spice-garden"
                class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition">
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <input [(ngModel)]="phone" name="phone" type="tel" placeholder="01XXXXXXXXX" required
                class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition">
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input [(ngModel)]="password" name="password" type="password" placeholder="Enter password" required
                class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition">
            </div>

            <button [disabled]="loading" type="submit"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2">
              <svg *ngIf="loading" class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <div class="mt-6 text-center">
            <a routerLink="/auth/register" class="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
              Create new account →
            </a>
          </div>

          <!-- Demo credentials -->
          <div class="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p class="text-xs font-semibold text-amber-800 mb-2">Demo Credentials</p>
            <div class="text-xs text-amber-700 space-y-1">
              <p>Phone: <code class="bg-amber-100 px-1 rounded">01710000001</code></p>
              <p>Password: <code class="bg-amber-100 px-1 rounded">password123</code></p>
              <p>Slug: <code class="bg-amber-100 px-1 rounded">spice-garden</code></p>
            </div>
          </div>
        </div>

        <p class="text-center text-slate-400 text-sm mt-6">© 2024 QuickBill POS — Bangladesh</p>
      </div>
    </div>
  `
})
export class LoginComponent {
  phone = '01710000001';
  password = 'password123';
  tenantSlug = 'spice-garden';
  loading = false;
  errorMsg = '';

  constructor(private auth: AuthService, private router: Router) {}

  onLogin() {
    this.loading = true;
    this.errorMsg = '';
    this.auth.login(this.phone, this.password, this.tenantSlug).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.auth.setData(res.data);
          this.router.navigate(['/pos']);
        }
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Login failed. Please check your credentials.';
      },
      complete: () => { this.loading = false; }
    });
  }
}