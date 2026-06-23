import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center p-4">
      <div class="w-full max-w-lg">
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">QuickBill POS</h1>
          <p class="text-emerald-300 mt-1">Create your restaurant account</p>
        </div>

        <div class="bg-white rounded-2xl shadow-2xl p-8">
          <div *ngIf="successMsg" class="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg mb-4">
            {{ successMsg }}
          </div>
          <div *ngIf="errorMsg" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {{ errorMsg }}
          </div>

          <form (ngSubmit)="onRegister()" class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Restaurant Name</label>
                <input [(ngModel)]="form.tenantName" name="tenantName" required class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">URL Slug</label>
                <input [(ngModel)]="form.slug" name="slug" required placeholder="my-restaurant" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Your Name</label>
                <input [(ngModel)]="form.ownerName" name="ownerName" required class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input [(ngModel)]="form.phone" name="phone" required type="tel" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input [(ngModel)]="form.email" name="email" type="email" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input [(ngModel)]="form.password" name="password" required type="password" minlength="6" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Address</label>
              <input [(ngModel)]="form.address" name="address" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none">
            </div>
            <button [disabled]="loading" type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition">
              {{ loading ? 'Creating Account...' : 'Create Account & Start Free Trial' }}
            </button>
          </form>
          <div class="mt-4 text-center">
            <a routerLink="/auth/login" class="text-emerald-600 hover:text-emerald-700 text-sm">← Back to login</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  form = { tenantName: '', slug: '', ownerName: '', phone: '', email: '', password: '', address: '', city: 'Dhaka' };
  loading = false;
  errorMsg = '';
  successMsg = '';

  constructor(private auth: AuthService, private router: Router) {}

  onRegister() {
    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';
    this.auth.register(this.form).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.auth.setData(res.data);
          this.router.navigate(['/pos']);
        }
      },
      error: (err) => { this.errorMsg = err.error?.message || 'Registration failed'; },
      complete: () => { this.loading = false; }
    });
  }
}