import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 max-w-3xl space-y-6">
      <h2 class="text-lg font-semibold text-slate-800">Settings</h2>

      <!-- Restaurant Info -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">Restaurant Information</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-xs text-slate-500">Restaurant Name</label>
            <input [(ngModel)]="settings.name" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">Phone</label>
            <input [(ngModel)]="settings.phone" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div class="col-span-2">
            <label class="text-xs text-slate-500">Address</label>
            <input [(ngModel)]="settings.address" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">Email</label>
            <input [(ngModel)]="settings.email" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">Currency</label>
            <select [(ngModel)]="settings.currency" class="w-full px-3 py-2 border rounded-lg outline-none mt-1">
              <option value="BDT">BDT (Bangladeshi Taka)</option>
            </select>
          </div>
        </div>
        <button (click)="saveSettings()" class="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Save Changes</button>
      </div>

      <!-- VAT Settings -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">NBR VAT Configuration</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-xs text-slate-500">BIN Number</label>
            <input [(ngModel)]="settings.binNumber" placeholder="e.g. 1234567890" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div class="flex items-end">
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" [(ngModel)]="settings.vatEnabled" class="rounded w-4 h-4 text-emerald-600">
              <span class="font-medium text-slate-700">Enable VAT on orders</span>
            </label>
          </div>
        </div>
        <p *ngIf="settings.vatEnabled" class="text-xs text-emerald-600 mt-2">
          VAT will be automatically calculated on all orders. Mushak 6.3 receipts will be generated.
        </p>
        <button (click)="saveSettings()" class="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Save VAT Settings</button>
      </div>

      <!-- Language -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">Language & Display</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-xs text-slate-500">Interface Language</label>
            <select [(ngModel)]="settings.language" class="w-full px-3 py-2 border rounded-lg outline-none mt-1">
              <option value="en">English</option>
              <option value="bn">Bangla (বাংলা)</option>
            </select>
          </div>
        </div>
        <button (click)="saveSettings()" class="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Save</button>
      </div>

      <!-- Subscription Info -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">Subscription</h3>
        <div class="flex items-center gap-4">
          <div class="flex-1">
            <p class="text-sm text-slate-500">Current Plan</p>
            <p class="text-xl font-bold text-slate-800 capitalize">{{ settings.subscriptionPlan || 'Free' }}</p>
          </div>
          <div class="flex-1">
            <p class="text-sm text-slate-500">Status</p>
            <span class="px-3 py-1 rounded-full text-xs font-bold"
              [class]="settings.subscriptionStatus === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'">
              {{ settings.subscriptionStatus }}
            </span>
          </div>
          <div class="flex-1">
            <p class="text-sm text-slate-500">Trial Ends</p>
            <p class="text-sm font-medium text-slate-700">{{ settings.trialEndsAt ? (settings.trialEndsAt | date:'mediumDate') : 'N/A' }}</p>
          </div>
        </div>
      </div>

      <!-- Change Password -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">Change Password</h3>
        <div class="space-y-3 max-w-md">
          <div>
            <label class="text-xs text-slate-500">Current Password</label>
            <input [(ngModel)]="pwdForm.current" type="password" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">New Password</label>
            <input [(ngModel)]="pwdForm.newPassword" type="password" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 mt-1">
          </div>
          <button (click)="changePassword()" class="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Update Password</button>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  settings: any = {};
  pwdForm = { current: '', newPassword: '' };
  saving = false;

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() { this.loadSettings(); }

  loadSettings() {
    this.api.get('/tenants/settings').subscribe((r: any) => {
      if (r.success) this.settings = r.data;
    });
  }

  saveSettings() {
    this.saving = true;
    this.api.put('/tenants/settings', this.settings).subscribe({
      next: (r: any) => {
        if (r.success) {
          this.settings = r.data;
          // Update stored tenant data
          const t = JSON.parse(localStorage.getItem('tenant') || '{}');
          Object.assign(t, this.settings);
          localStorage.setItem('tenant', JSON.stringify(t));
          alert('Settings saved successfully!');
        }
      },
      error: (e) => alert(e.error?.message || 'Failed to save'),
      complete: () => { this.saving = false; },
    });
  }

  changePassword() {
    if (!this.pwdForm.current || !this.pwdForm.newPassword) return;
    this.api.post('/auth/change-password', this.pwdForm).subscribe({
      next: () => { alert('Password changed successfully!'); this.pwdForm = { current: '', newPassword: '' }; },
      error: (e) => alert(e.error?.message || 'Failed'),
    });
  }
}