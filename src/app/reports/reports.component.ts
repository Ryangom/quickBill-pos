import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Sales Reports</h2>
        <div class="flex gap-2">
          <input [ngModel]="dateStr" type="date" (ngModelChange)="loadReport()" class="px-3 py-2 border rounded-lg text-sm outline-none">
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-5 gap-4">
        <div class="bg-white rounded-xl p-4 border">
          <p class="text-xs text-slate-500">Revenue</p>
          <p class="text-xl font-bold text-emerald-600">৳{{ s.totalRevenue?.toFixed(0) || 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-4 border">
          <p class="text-xs text-slate-500">Orders</p>
          <p class="text-xl font-bold text-slate-800">{{ s.totalOrders || 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-4 border">
          <p class="text-xs text-slate-500">Avg Order</p>
          <p class="text-xl font-bold text-slate-800">৳{{ s.avgOrderValue?.toFixed(0) || 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-4 border">
          <p class="text-xs text-slate-500">VAT Collected</p>
          <p class="text-xl font-bold text-amber-600">৳{{ s.totalVat?.toFixed(0) || 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-4 border">
          <p class="text-xs text-slate-500">Discounts</p>
          <p class="text-xl font-bold text-red-500">৳{{ s.totalDiscount?.toFixed(0) || 0 }}</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-6">
        <!-- Hourly Chart -->
        <div class="bg-white rounded-xl border p-5">
          <h3 class="font-semibold mb-4">Hourly Sales Breakdown</h3>
          <div class="space-y-2">
            <div *ngFor="let h of hourly" class="flex items-center gap-3">
              <span class="w-12 text-xs text-slate-500 text-right">{{ h._id }}:00</span>
              <div class="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full flex items-center pl-2 transition-all"
                  [style.width.%]="maxH > 0 ? (h.revenue / maxH) * 100 : 0">
                  <span *ngIf="(h.revenue / maxH) * 100 > 15" class="text-[10px] text-white font-medium">৳{{ h.revenue?.toFixed(0) }}</span>
                </div>
              </div>
              <span class="text-xs text-slate-400 w-8">{{ h.orders }}ord</span>
            </div>
          </div>
        </div>

        <!-- Top Items -->
        <div class="bg-white rounded-xl border p-5">
          <h3 class="font-semibold mb-4">Top Selling Items</h3>
          <table class="w-full">
            <thead><tr class="text-xs text-slate-500 uppercase">
              <th class="text-left pb-2">#</th><th class="text-left pb-2">Item</th>
              <th class="text-right pb-2">Qty</th><th class="text-right pb-2">Revenue</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let item of topItems; let i = index" class="border-t border-slate-100">
                <td class="py-2 text-sm text-slate-400">{{ i + 1 }}</td>
                <td class="py-2 text-sm text-slate-700">{{ item._id }}</td>
                <td class="py-2 text-sm text-right text-slate-600">{{ item.quantity }}</td>
                <td class="py-2 text-sm text-right font-semibold text-emerald-600">৳{{ item.revenue?.toFixed(0) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Payment Breakdown -->
      <div class="bg-white rounded-xl border p-5">
        <h3 class="font-semibold mb-4">Payment Method Breakdown</h3>
        <div class="grid grid-cols-5 gap-4">
          <div *ngFor="let p of payments" class="text-center p-4 bg-slate-50 rounded-xl">
            <p class="text-sm font-medium capitalize text-slate-700">{{ p._id }}</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">৳{{ p.total?.toFixed(0) }}</p>
            <p class="text-xs text-slate-400">{{ p.count }} transactions</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ReportsComponent implements OnInit {
  s: any = {};
  hourly: any[] = [];
  topItems: any[] = [];
  payments: any[] = [];
  dateStr = new Date().toISOString().split('T')[0];
  get maxH() { return Math.max(...this.hourly.map(h => h.revenue || 0), 1); }

  constructor(private api: ApiService) {}
  ngOnInit() { this.loadReport(); }
  loadReport() {
    this.api.get('/reports/daily-sales', { date: this.dateStr }).subscribe((r: any) => {
      if (r.success) {
        this.s = r.data.summary || {};
        this.hourly = r.data.hourlySales || [];
        this.topItems = r.data.topItems || [];
        this.payments = r.data.paymentBreakdown || [];
      }
    });
  }
}