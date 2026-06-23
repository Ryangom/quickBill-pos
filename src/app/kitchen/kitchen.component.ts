import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { SocketService } from '../core/socket.service';

type UnsubscribeFn = () => void;

@Component({
  selector: 'app-kitchen',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="h-full bg-slate-900 p-4 overflow-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Kitchen Display</h1>
          <p class="text-slate-400 text-sm">Active orders: {{ orders.length }}</p>
        </div>
        <div class="flex gap-2">
          <button *ngFor="let f of filters" (click)="activeFilter = f.value"
            [class]="activeFilter === f.value ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'"
            class="px-3 py-1.5 rounded-lg text-xs font-medium transition">
            {{ f.label }} ({{ getOrderCount(f.value) }})
          </button>
        </div>
      </div>

      <!-- Orders Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div *ngFor="let order of filteredOrders" class="rounded-xl overflow-hidden"
          [class.border-l-4]="true"
          [class.border-amber-500]="getMinutesAgo(order.createdAt) > 20"
          [class.border-emerald-500]="getMinutesAgo(order.createdAt) <= 10"
          [class.border-blue-500]="getMinutesAgo(order.createdAt) > 10 && getMinutesAgo(order.createdAt) <= 20">
          <div class="bg-slate-800 p-4">
            <!-- Order Header -->
            <div class="flex items-center justify-between mb-3">
              <div>
                <span class="text-lg font-bold text-white">#{{ order.orderNumber }}</span>
                <span *ngIf="order.tableId" class="ml-2 px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded font-medium">
                  {{ order.tableId?.name }}
                </span>
              </div>
              <div class="text-right">
                <span class="text-2xl font-mono font-bold"
                  [class.text-emerald-400]="getMinutesAgo(order.createdAt) <= 10"
                  [class.text-amber-400]="getMinutesAgo(order.createdAt) > 10 && getMinutesAgo(order.createdAt) <= 20"
                  [class.text-red-400]="getMinutesAgo(order.createdAt) > 20">
                  {{ getMinutesAgo(order.createdAt) }}m
                </span>
                <p class="text-[10px] text-slate-500">{{ formatTime(order.createdAt) }}</p>
              </div>
            </div>

            <div class="flex items-center gap-2 mb-3">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                [class]="order.type === 'dine_in' ? 'bg-blue-500/20 text-blue-400' : order.type === 'takeaway' ? 'bg-purple-500/20 text-purple-400' : 'bg-green-500/20 text-green-400'">
                {{ order.type }}
              </span>
              <span *ngIf="order.customerName" class="text-xs text-slate-400">{{ order.customerName }}</span>
            </div>

            <!-- Items -->
            <div class="space-y-2 mb-3">
              <div *ngFor="let item of order.items" class="flex items-start gap-2"
                [class.opacity-50]="item.status === 'ready' || item.status === 'served'">
                <span class="bg-emerald-600 text-white text-xs font-bold w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  {{ item.quantity }}
                </span>
                <div class="flex-1">
                  <p class="text-white text-sm font-medium" [class.line-through]="item.status === 'ready' || item.status === 'served'">{{ item.name }}</p>
                  <p *ngIf="item.variant" class="text-emerald-400 text-xs">{{ item.variant }}</p>
                  <div *ngFor="let m of item.modifiers" class="text-slate-400 text-[10px]">+ {{ m.name }}</div>
                  <p *ngIf="item.notes" class="text-amber-400 text-[10px] italic mt-0.5">📝 {{ item.notes }}</p>
                </div>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                  [class]="getStatusColor(item.status)">
                  {{ item.status }}
                </span>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex gap-2">
              <button *ngIf="canAdvanceStatus(order.status, 'confirmed')" (click)="updateOrderStatus(order._id, 'confirmed')"
                class="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 rounded-lg transition">Confirm</button>
              <button *ngIf="canAdvanceStatus(order.status, 'preparing')" (click)="updateOrderStatus(order._id, 'preparing')"
                class="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium py-2 rounded-lg transition">Start Prep</button>
              <button *ngIf="canAdvanceStatus(order.status, 'ready')" (click)="updateOrderStatus(order._id, 'ready')"
                class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium py-2 rounded-lg transition">Ready!</button>
              <button *ngIf="canAdvanceStatus(order.status, 'served')" (click)="updateOrderStatus(order._id, 'served')"
                class="flex-1 bg-slate-600 hover:bg-slate-700 text-white text-xs font-medium py-2 rounded-lg transition">Served</button>
              <button *ngIf="canAdvanceStatus(order.status, 'completed')" (click)="updateOrderStatus(order._id, 'completed')"
                class="flex-1 bg-slate-600 hover:bg-slate-700 text-white text-xs font-medium py-2 rounded-lg transition">Complete</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div *ngIf="filteredOrders.length === 0" class="flex items-center justify-center h-64 text-slate-500">
        <div class="text-center">
          <svg class="w-16 h-16 mx-auto mb-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <p class="text-lg">No active orders</p>
          <p class="text-sm mt-1">New orders will appear here in real-time</p>
        </div>
      </div>
    </div>
  `
})
export class KitchenComponent implements OnInit, OnDestroy {
  orders: any[] = [];
  activeFilter = 'all';
  private subs: UnsubscribeFn[] = [];

  filters = [
    { value: 'all', label: 'All' },
    { value: 'placed', label: 'New' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
  ];

  get filteredOrders() {
    if (this.activeFilter === 'all') return this.orders;
    return this.orders.filter(o => o.status === this.activeFilter);
  }

  constructor(private api: ApiService, private socket: SocketService) {}

  ngOnInit() {
    this.loadOrders();
    this.subs.push(this.socket.on('order:new', () => this.loadOrders()));
    this.subs.push(this.socket.on('kitchen:update', () => this.loadOrders()));
    this.subs.push(this.socket.on('order:updated', () => this.loadOrders()));
  }

  ngOnDestroy() { this.subs.forEach(s => s()); }

  loadOrders() {
    this.api.get('/kitchen/orders').subscribe((res: any) => {
      if (res.success) this.orders = res.data;
    });
  }

  updateOrderStatus(orderId: string, status: string) {
    this.api.patch(`/kitchen/orders/${orderId}/status`, { status }).subscribe({
      next: () => { this.loadOrders(); },
      error: (err) => { alert(err.error?.message || 'Failed to update status'); }
    });
  }

  getMinutesAgo(dateStr: string): number {
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  }

  formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  getOrderCount(status: string): number {
    if (status === 'all') return this.orders.length;
    return this.orders.filter(o => o.status === status).length;
  }

  canAdvanceStatus(current: string, next: string): boolean {
    const flow: any = { placed: ['confirmed', 'cancelled'], confirmed: ['preparing'], preparing: ['ready'], ready: ['served'], served: ['completed'] };
    return (flow[current] || []).includes(next);
  }

  getStatusColor(status: string): string {
    const colors: any = {
      placed: 'bg-slate-600 text-slate-300', confirmed: 'bg-blue-600/30 text-blue-400',
      preparing: 'bg-amber-600/30 text-amber-400', ready: 'bg-emerald-600/30 text-emerald-400',
      served: 'bg-purple-600/30 text-purple-400', completed: 'bg-slate-700 text-slate-400',
      cancelled: 'bg-red-600/30 text-red-400',
    };
    return colors[status] || 'bg-slate-600 text-slate-300';
  }
}