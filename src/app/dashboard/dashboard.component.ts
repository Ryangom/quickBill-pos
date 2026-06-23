import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <!-- Date selector -->
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Today's Overview</h2>
        <input [ngModel]="todayStr" type="date" (ngModelChange)="loadReport($event)" class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500">
      </div>

      <!-- Stat Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-500">Total Revenue</p>
              <p class="text-3xl font-bold text-slate-800 mt-1">৳{{ summary?.totalRevenue?.toFixed(0) || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
          </div>
        </div>
        <div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-500">Total Orders</p>
              <p class="text-3xl font-bold text-slate-800 mt-1">{{ summary?.totalOrders || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            </div>
          </div>
        </div>
        <div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-500">Avg Order Value</p>
              <p class="text-3xl font-bold text-slate-800 mt-1">৳{{ summary?.avgOrderValue?.toFixed(0) || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </div>
          </div>
        </div>
        <div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-500">Total VAT</p>
              <p class="text-3xl font-bold text-slate-800 mt-1">৳{{ summary?.totalVat?.toFixed(0) || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"/></svg>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Hourly Sales -->
        <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h3 class="font-semibold text-slate-800 mb-4">Hourly Sales</h3>
          <div class="flex items-end gap-1 h-48">
            <div *ngFor="let h of hourlySales" class="flex-1 flex flex-col items-center gap-1">
              <span class="text-[9px] text-slate-500">৳{{ (h.revenue / 1000).toFixed(1) }}k</span>
              <div class="w-full bg-emerald-500 rounded-t transition-all hover:bg-emerald-600"
                [style.height.px]="maxHourlyRevenue > 0 ? (h.revenue / maxHourlyRevenue) * 160 : 0"
                title="{{ h._id }}:00 - {{ h.orders }} orders">
              </div>
              <span class="text-[10px] text-slate-400">{{ h._id }}h</span>
            </div>
          </div>
        </div>

        <!-- Payment Breakdown -->
        <div class="bg-white rounded-xl border border-slate-200 p-5">
          <h3 class="font-semibold text-slate-800 mb-4">Payment Methods</h3>
          <div class="space-y-3">
            <div *ngFor="let p of paymentBreakdown" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full" [class]="getPaymentColor(p._id)"></div>
                <span class="text-sm text-slate-700 capitalize">{{ p._id }}</span>
              </div>
              <div class="text-right">
                <span class="text-sm font-semibold">৳{{ p.total?.toFixed(0) }}</span>
                <span class="text-xs text-slate-400 ml-1">({{ p.count }})</span>
              </div>
            </div>
            <div *ngIf="paymentBreakdown.length === 0" class="text-sm text-slate-400 text-center py-4">No sales data yet</div>
          </div>
        </div>
      </div>

      <!-- Top Items & Order Types -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl border border-slate-200 p-5">
          <h3 class="font-semibold text-slate-800 mb-4">Top Selling Items</h3>
          <div class="space-y-2">
            <div *ngFor="let item of topItems; let i = index" class="flex items-center gap-3">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                [class]="i < 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'">{{ i + 1 }}</span>
              <span class="flex-1 text-sm text-slate-700">{{ item._id }}</span>
              <span class="text-sm font-semibold text-slate-800">{{ item.quantity }} sold</span>
              <span class="text-sm text-emerald-600 font-bold">৳{{ item.revenue?.toFixed(0) }}</span>
            </div>
            <div *ngIf="topItems.length === 0" class="text-sm text-slate-400 text-center py-4">No items sold yet</div>
          </div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-5">
          <h3 class="font-semibold text-slate-800 mb-4">Order Types</h3>
          <div class="space-y-3">
            <div *ngFor="let t of orderTypes" class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span class="text-sm font-medium capitalize text-slate-700">{{ t._id }}</span>
              <div class="flex items-center gap-3">
                <span class="text-sm text-slate-500">{{ t.count }} orders</span>
                <span class="text-sm font-bold text-emerald-600">৳{{ t.revenue?.toFixed(0) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  summary: any = {};
  hourlySales: any[] = [];
  paymentBreakdown: any[] = [];
  topItems: any[] = [];
  orderTypes: any[] = [];
  todayStr = new Date().toISOString().split('T')[0];

  get maxHourlyRevenue() { return Math.max(...this.hourlySales.map(h => h.revenue || 0), 1); }

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadReport(this.todayStr); }

  loadReport(date?: string) {
    const params = date ? { date } : {};
    this.api.get('/reports/daily-sales', params).subscribe((res: any) => {
      if (res.success) {
        this.summary = res.data.summary;
        this.hourlySales = res.data.hourlySales || [];
        this.paymentBreakdown = res.data.paymentBreakdown || [];
        this.topItems = res.data.topItems || [];
        this.orderTypes = res.data.orderTypes || [];
      }
    });
  }

  getPaymentColor(method: string): string {
    const colors: any = { cash: 'bg-emerald-500', bkash: 'bg-pink-500', nagad: 'bg-orange-500', card: 'bg-blue-500', rocket: 'bg-purple-500' };
    return colors[method] || 'bg-slate-400';
  }
}