import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { SocketService } from '../core/socket.service';
import { Subscription } from 'rxjs';

type UnsubscribeFn = () => void;

interface CartItem {
  menuItemId: string; name: string; variant?: string; quantity: number;
  unitPrice: number; modifiers: { name: string; price: number }[];
  notes: string; total: number;
}

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-full">
      <!-- LEFT: Menu Panel -->
      <div class="flex-1 flex flex-col bg-slate-50">
        <!-- Search + Type -->
        <div class="p-3 bg-white border-b border-slate-200 space-y-2">
          <div class="flex gap-2">
            <div class="flex-1 relative">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input [(ngModel)]="searchTerm" placeholder="Search menu items..." class="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-0 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
          </div>
          <!-- Order Type -->
          <div class="flex gap-2">
            <button *ngFor="let t of orderTypes" (click)="orderType = t.value"
              [class]="orderType === t.value ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-3 py-1.5 rounded-lg text-xs font-medium transition">
              {{ t.label }}
            </button>
            <!-- Table Select (dine-in) -->
            <select *ngIf="orderType === 'dine_in'" [(ngModel)]="selectedTableId" class="px-3 py-1.5 rounded-lg text-xs bg-amber-50 border border-amber-200 text-amber-800 outline-none">
              <option value="">Select Table</option>
              <option *ngFor="let t of tables" [value]="t._id">{{ t.name }} ({{ t.capacity }})</option>
            </select>
          </div>
        </div>

        <!-- Category Tabs -->
        <div class="flex gap-1 px-3 py-2 bg-white border-b overflow-x-auto flex-shrink-0">
          <button (click)="selectedCategory = ''"
            [class]="!selectedCategory ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition">All Items</button>
          <button *ngFor="let cat of categories" (click)="selectedCategory = cat._id"
            [class]="selectedCategory === cat._id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition">
            {{ cat.name }}
          </button>
        </div>

        <!-- Menu Items Grid -->
        <div class="flex-1 overflow-auto p-3">
          <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            <div *ngFor="let item of filteredItems" (click)="addToCart(item)"
              class="bg-white rounded-xl p-3 border border-slate-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
              [class.opacity-50]="!item.isAvailable">
              <div class="flex items-start justify-between mb-2">
                <span *ngIf="item.isPopular" class="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded">POPULAR</span>
                <span *ngIf="item.hasVariants" class="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded ml-auto">VARIANTS</span>
              </div>
              <h3 class="font-semibold text-slate-800 text-sm leading-tight mb-1">{{ item.name }}</h3>
              <p *ngIf="item.nameBn" class="text-xs text-slate-400 mb-1">{{ item.nameBn }}</p>
              <p class="text-emerald-600 font-bold">৳{{ item.price }}</p>
              <div *ngIf="item.preparationTimeMinutes" class="text-[10px] text-slate-400 mt-1">⏱ {{ item.preparationTimeMinutes }} min</div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: Cart Panel -->
      <div class="w-96 bg-white border-l border-slate-200 flex flex-col flex-shrink-0">
        <!-- Cart Header -->
        <div class="p-3 border-b border-slate-200 bg-slate-900 text-white">
          <div class="flex items-center justify-between">
            <h2 class="font-bold">Current Order</h2>
            <button (click)="clearCart()" class="text-xs text-slate-400 hover:text-red-400">Clear</button>
          </div>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-auto p-3 space-y-2">
          <div *ngIf="cart.length === 0" class="text-center text-slate-400 py-12">
            <svg class="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/></svg>
            <p class="text-sm">No items in cart</p>
            <p class="text-xs mt-1">Click menu items to add</p>
          </div>

          <div *ngFor="let item of cart; let i = index" class="bg-slate-50 rounded-lg p-3">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-sm text-slate-800">{{ item.name }}</p>
                <p *ngIf="item.variant" class="text-xs text-emerald-600">{{ item.variant }}</p>
                <div *ngFor="let m of item.modifiers" class="text-[10px] text-slate-500">+ {{ m.name }} (৳{{ m.price }})</div>
                <p *ngIf="item.notes" class="text-[10px] text-amber-600 italic mt-1">Note: {{ item.notes }}</p>
              </div>
              <button (click)="removeFromCart(i)" class="text-red-400 hover:text-red-600 ml-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
            <div class="flex items-center justify-between mt-2">
              <div class="flex items-center gap-2 bg-white rounded-lg border border-slate-200">
                <button (click)="updateQty(i, -1)" class="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-l-lg text-sm font-bold">−</button>
                <span class="text-sm font-semibold w-6 text-center">{{ item.quantity }}</span>
                <button (click)="updateQty(i, 1)" class="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-r-lg text-sm font-bold">+</button>
              </div>
              <span class="font-bold text-slate-800">৳{{ item.total }}</span>
            </div>
          </div>
        </div>

        <!-- Order Notes -->
        <div class="px-3 pb-2">
          <input [(ngModel)]="orderNotes" placeholder="Order notes..." class="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500">
        </div>

        <!-- Totals -->
        <div class="border-t border-slate-200 p-3 space-y-1.5 bg-slate-50">
          <div class="flex justify-between text-sm">
            <span class="text-slate-500">Subtotal</span>
            <span class="font-medium">৳{{ subtotal.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between text-sm items-center">
            <span class="text-slate-500">Discount</span>
            <div class="flex items-center gap-1">
              <input [(ngModel)]="discountAmount" type="number" min="0" class="w-16 px-2 py-0.5 border rounded text-xs text-right outline-none" placeholder="0">
            </div>
          </div>
          <div *ngIf="vatEnabled" class="flex justify-between text-sm">
            <span class="text-slate-500">VAT</span>
            <span class="font-medium">৳{{ vatAmount.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between text-lg font-bold pt-2 border-t border-slate-200">
            <span>Total</span>
            <span class="text-emerald-600">৳{{ total.toFixed(2) }}</span>
          </div>
        </div>

        <!-- Payment Buttons -->
        <div class="p-3 bg-white border-t border-slate-200 space-y-2">
          <div *ngIf="!showPayment" class="grid grid-cols-2 gap-2">
            <button *ngFor="let m of paymentMethods" (click)="openPayment(m.value)"
              class="py-2.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5"
              [class]="m.color">
              <span [innerHTML]="m.icon"></span> {{ m.label }}
            </button>
          </div>

          <!-- Payment Modal -->
          <div *ngIf="showPayment" class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-sm">Payment: {{ selectedPaymentMethod | uppercase }}</h3>
              <button (click)="showPayment = false" class="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <!-- Cash payment -->
            <div *ngIf="selectedPaymentMethod === 'cash'" class="space-y-2">
              <div>
                <label class="text-xs text-slate-500">Amount Tendered</label>
                <input [(ngModel)]="cashTendered" type="number" class="w-full px-3 py-2 border rounded-lg text-lg font-bold text-center outline-none focus:ring-2 focus:ring-emerald-500">
              </div>
              <div *ngIf="cashTendered >= total" class="text-center p-3 bg-emerald-50 rounded-lg">
                <p class="text-xs text-emerald-600">Change</p>
                <p class="text-2xl font-bold text-emerald-700">৳{{ (cashTendered - total).toFixed(2) }}</p>
              </div>
              <!-- Quick cash buttons -->
              <div class="grid grid-cols-4 gap-1">
                <button *ngFor="let q of quickCash" (click)="cashTendered = q" class="py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium transition">৳{{ q }}</button>
              </div>
            </div>

            <!-- Digital payment -->
            <div *ngIf="selectedPaymentMethod !== 'cash'" class="space-y-2">
              <div>
                <label class="text-xs text-slate-500">Customer Phone</label>
                <input [(ngModel)]="digitalPhone" type="tel" placeholder="01XXXXXXXXX" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
              </div>
              <div>
                <label class="text-xs text-slate-500">Amount</label>
                <input [ngModel]="total" disabled class="w-full px-3 py-2 border rounded-lg bg-slate-50 text-sm">
              </div>
            </div>

            <button (click)="processPayment()" [disabled]="cart.length === 0 || processing"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2">
              <svg *ngIf="processing" class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              {{ processing ? 'Processing...' : 'Confirm Payment  ৳' + total.toFixed(0) }}
            </button>
          </div>
        </div>
      </div>

      <!-- Variant Selection Modal -->
      <div *ngIf="showVariantModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-96 shadow-2xl">
          <h3 class="font-bold text-lg mb-1">{{ variantModalItem?.name }}</h3>
          <p class="text-sm text-slate-500 mb-4">Select a variant</p>
          <div class="space-y-2">
            <button *ngFor="let v of variantModalItem?.variants" (click)="selectVariant(v)"
              class="w-full flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:border-emerald-500 hover:bg-emerald-50 transition">
              <span class="font-medium">{{ v.name }}</span>
              <span class="font-bold text-emerald-600">৳{{ v.price }}</span>
            </button>
            <button (click)="showVariantModal = false" class="w-full py-2 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Success Modal -->
      <div *ngIf="showSuccess" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-8 w-96 shadow-2xl text-center">
          <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </div>
          <h3 class="text-2xl font-bold text-slate-800 mb-1">Payment Successful!</h3>
          <p class="text-4xl font-bold text-emerald-600 mb-1">৳{{ lastPaidTotal }}</p>
          <p class="text-sm text-slate-500 mb-1">Order #{{ lastOrderNumber }}</p>
          <p class="text-xs text-slate-400 mb-6">{{ lastPaymentMethod | uppercase }}</p>
          <div class="flex gap-3">
            <button (click)="newOrder()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition">New Order</button>
            <button (click)="printReceipt()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-lg transition">Print Receipt</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PosComponent implements OnInit, OnDestroy {
  categories: any[] = [];
  allItems: any[] = [];
  tables: any[] = [];
  cart: CartItem[] = [];
  selectedCategory = '';
  searchTerm = '';
  orderType = 'dine_in';
  selectedTableId = '';
  orderNotes = '';
  discountAmount = 0;
  vatEnabled = false;

  showPayment = false;
  selectedPaymentMethod = 'cash';
  cashTendered = 0;
  digitalPhone = '';
  processing = false;

  showVariantModal = false;
  variantModalItem: any = null;

  showSuccess = false;
  lastOrderNumber = 0;
  lastPaidTotal = 0;
  lastPaymentMethod = '';

  quickCash = [50, 100, 500, 1000, 2000, 5000];
  orderTypes = [
    { value: 'dine_in', label: '🍽 Dine-in' },
    { value: 'takeaway', label: '📦 Takeaway' },
    { value: 'delivery', label: '🛵 Delivery' },
  ];
  paymentMethods = [
    { value: 'cash', label: 'Cash', icon: '💵', color: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' },
    { value: 'bkash', label: 'bKash', icon: '📱', color: 'bg-pink-100 text-pink-800 hover:bg-pink-200' },
    { value: 'nagad', label: 'Nagad', icon: '📱', color: 'bg-orange-100 text-orange-800 hover:bg-orange-200' },
    { value: 'card', label: 'Card', icon: '💳', color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
  ];

  private subs: UnsubscribeFn[] = [];

  get filteredItems() {
    let items = this.allItems;
    if (this.selectedCategory) items = items.filter(i => i.categoryId?._id === this.selectedCategory);
    if (this.searchTerm) {
      const s = this.searchTerm.toLowerCase();
      items = items.filter(i => i.name?.toLowerCase().includes(s) || i.nameBn?.includes(s));
    }
    return items;
  }

  get subtotal() { return this.cart.reduce((sum, i) => sum + i.total, 0); }
  get vatAmount() { return this.vatEnabled ? Math.round(this.subtotal * 0.1304 * 100) / 100 : 0; }
  get total() { return Math.max(0, this.subtotal - this.discountAmount + this.vatAmount); }

  constructor(private api: ApiService, private auth: AuthService, private socket: SocketService) {}

  ngOnInit() {
    this.vatEnabled = this.auth.tenant?.vatEnabled || false;
    this.loadMenu();
    this.loadTables();

    this.subs.push(this.socket.on('item:unavailable', (data: any) => {
      const item = this.allItems.find(i => i._id === data.itemId);
      if (item) item.isAvailable = data.isAvailable;
    }));
  }

  ngOnDestroy() { this.subs.forEach(s => s()); }

  loadMenu() {
    this.api.get('/pos/menu').subscribe((res: any) => {
      if (res.success) {
        const groups: any[] = res.data;
        this.categories = groups.map((g: any) => ({ _id: g._id, name: g.name }));
        this.allItems = groups.flatMap((g: any) => g.items || []);
      }
    });
  }

  loadTables() {
    this.api.get('/pos/tables').subscribe((res: any) => {
      if (res.success) this.tables = res.data.filter((t: any) => t.status === 'available');
    });
  }

  addToCart(item: any) {
    if (!item.isAvailable) return;
    if (item.hasVariants && item.variants?.length > 0) {
      this.variantModalItem = item;
      this.showVariantModal = true;
      return;
    }
    this.addItemToCart(item, undefined);
  }

  selectVariant(variant: any) {
    this.showVariantModal = false;
    this.addItemToCart(this.variantModalItem, variant);
  }

  addItemToCart(item: any, variant?: any) {
    const price = variant?.price || item.price;
    const existing = this.cart.find(c => c.menuItemId === item._id && c.variant === variant?.name);
    if (existing) {
      existing.quantity++;
      existing.total = (existing.unitPrice + existing.modifiers.reduce((s: number, m: any) => s + m.price, 0)) * existing.quantity;
    } else {
      this.cart.push({
        menuItemId: item._id,
        name: item.name,
        variant: variant?.name,
        quantity: 1,
        unitPrice: price,
        modifiers: [],
        notes: '',
        total: price,
      });
    }
  }

  updateQty(index: number, delta: number) {
    this.cart[index].quantity += delta;
    if (this.cart[index].quantity <= 0) this.cart.splice(index, 1);
    else {
      const item = this.cart[index];
      item.total = (item.unitPrice + item.modifiers.reduce((s: number, m: any) => s + m.price, 0)) * item.quantity;
    }
  }

  removeFromCart(index: number) { this.cart.splice(index, 1); }
  clearCart() { this.cart = []; this.discountAmount = 0; this.orderNotes = ''; this.selectedTableId = ''; }

  openPayment(method: string) {
    this.selectedPaymentMethod = method;
    this.showPayment = true;
    if (method === 'cash') {
      this.cashTendered = Math.ceil(this.total / 100) * 100;
    }
  }

  processPayment() {
    if (this.selectedPaymentMethod === 'cash' && this.cashTendered < this.total) return;
    this.processing = true;

    const payments = [{ method: this.selectedPaymentMethod, amount: this.total, transactionId: `TXN${Date.now()}` }];

    this.api.post('/pos/orders', {
      items: this.cart.map(c => ({ menuItemId: c.menuItemId, variant: c.variant, quantity: c.quantity, modifiers: c.modifiers, notes: c.notes })),
      type: this.orderType,
      tableId: this.selectedTableId || null,
      notes: this.orderNotes,
      discountAmount: this.discountAmount,
    }).subscribe({
      next: (orderRes: any) => {
        if (orderRes.success) {
          const order = orderRes.data;
          this.api.post(`/orders/${order._id}/pay`, { payments }).subscribe({
            next: (payRes: any) => {
              if (payRes.success) {
                this.lastOrderNumber = order.orderNumber;
                this.lastPaidTotal = this.total;
                this.lastPaymentMethod = this.selectedPaymentMethod;
                this.showSuccess = true;
                this.showPayment = false;
              }
              this.processing = false;
            },
            error: () => { this.processing = false; }
          });
        }
      },
      error: () => { this.processing = false; }
    });
  }

  newOrder() {
    this.showSuccess = false;
    this.clearCart();
    this.loadTables();
  }

  printReceipt() { alert('Receipt sent to printer! (In production, this would print via thermal printer)'); }
}