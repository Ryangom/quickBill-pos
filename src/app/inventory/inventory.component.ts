import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Inventory Management</h2>
        <div class="flex gap-2">
          <input [(ngModel)]="searchTerm" placeholder="Search items..." class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 w-64">
          <button (click)="openAddModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">+ Add Item</button>
        </div>
      </div>

      <!-- Low Stock Alert -->
      <div *ngIf="lowStockItems.length > 0" class="bg-red-50 border border-red-200 rounded-xl p-4">
        <div class="flex items-center gap-2 mb-2">
          <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
          <h3 class="font-semibold text-red-800">Low Stock Alert ({{ lowStockItems.length }} items)</h3>
        </div>
        <div class="flex flex-wrap gap-2">
          <span *ngFor="let item of lowStockItems" class="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium">
            {{ item.name }}: {{ item.currentStock }} {{ item.unit }} (min: {{ item.reorderLevel }})
          </span>
        </div>
      </div>

      <!-- Inventory Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50">
            <tr>
              <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Item Name</th>
              <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Category</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Stock</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Unit</th>
              <th class="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Avg Cost</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of filteredItems" class="border-t border-slate-100 hover:bg-slate-50 transition">
              <td class="px-4 py-3">
                <p class="font-medium text-sm text-slate-800">{{ item.name }}</p>
                <p *ngIf="item.supplier" class="text-xs text-slate-400">Supplier: {{ item.supplier }}</p>
              </td>
              <td class="px-4 py-3 text-sm text-slate-600">{{ item.category || '-' }}</td>
              <td class="px-4 py-3 text-center">
                <span class="font-bold text-sm" [class.text-red-600]="item.currentStock <= item.reorderLevel" [class.text-slate-800]="item.currentStock > item.reorderLevel">
                  {{ item.currentStock }}
                </span>
                <span class="text-xs text-slate-400"> / {{ item.reorderLevel }}</span>
              </td>
              <td class="px-4 py-3 text-center text-sm text-slate-600">{{ item.unit }}</td>
              <td class="px-4 py-3 text-right text-sm text-slate-600">৳{{ item.avgPurchasePrice?.toFixed(0) || 0 }}</td>
              <td class="px-4 py-3 text-center">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  [class]="item.currentStock <= item.reorderLevel ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'">
                  {{ item.currentStock <= item.reorderLevel ? 'LOW' : 'OK' }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <button (click)="openAdjustModal(item)" class="text-emerald-600 hover:text-emerald-800 text-sm font-medium mr-2">Adjust</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="filteredItems.length === 0" class="text-center py-12 text-slate-400">No inventory items found</div>
      </div>

      <!-- Add Item Modal -->
      <div *ngIf="showAddModal" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-96 shadow-xl">
          <h3 class="font-bold text-lg mb-4">Add Inventory Item</h3>
          <div class="space-y-3">
            <div>
              <label class="text-xs text-slate-500">Item Name</label>
              <input [(ngModel)]="addForm.name" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-xs text-slate-500">Unit</label>
                <select [(ngModel)]="addForm.unit" class="w-full px-3 py-2 border rounded-lg outline-none">
                  <option value="kg">Kg</option>
                  <option value="liter">Liter</option>
                  <option value="piece">Piece</option>
                  <option value="pack">Pack</option>
                  <option value="bag">Bag</option>
                </select>
              </div>
              <div>
                <label class="text-xs text-slate-500">Category</label>
                <input [(ngModel)]="addForm.category" class="w-full px-3 py-2 border rounded-lg outline-none">
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-xs text-slate-500">Current Stock</label>
                <input [(ngModel)]="addForm.currentStock" type="number" class="w-full px-3 py-2 border rounded-lg outline-none">
              </div>
              <div>
                <label class="text-xs text-slate-500">Reorder Level</label>
                <input [(ngModel)]="addForm.reorderLevel" type="number" class="w-full px-3 py-2 border rounded-lg outline-none">
              </div>
            </div>
            <div>
              <label class="text-xs text-slate-500">Avg Purchase Price (৳)</label>
              <input [(ngModel)]="addForm.avgPurchasePrice" type="number" class="w-full px-3 py-2 border rounded-lg outline-none">
            </div>
          </div>
          <div class="flex gap-2 mt-4">
            <button (click)="saveNewItem()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Save</button>
            <button (click)="showAddModal = false" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Adjust Stock Modal -->
      <div *ngIf="showAdjustModal" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-96 shadow-xl">
          <h3 class="font-bold text-lg mb-1">Adjust Stock</h3>
          <p class="text-sm text-slate-500 mb-4">{{ adjustItem?.name }} — Current: {{ adjustItem?.currentStock }} {{ adjustItem?.unit }}</p>
          <div class="space-y-3">
            <div>
              <label class="text-xs text-slate-500">Action</label>
              <div class="flex gap-2 mt-1">
                <button (click)="adjustType = 'add'" [class]="adjustType === 'add' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'" class="flex-1 py-2 rounded-lg text-sm font-medium">Add Stock</button>
                <button (click)="adjustType = 'subtract'" [class]="adjustType === 'subtract' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'" class="flex-1 py-2 rounded-lg text-sm font-medium">Remove Stock</button>
              </div>
            </div>
            <div>
              <label class="text-xs text-slate-500">Quantity</label>
              <input [(ngModel)]="adjustQty" type="number" min="0" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Reason</label>
              <input [(ngModel)]="adjustReason" placeholder="e.g. New delivery, wastage..." class="w-full px-3 py-2 border rounded-lg outline-none">
            </div>
          </div>
          <div class="flex gap-2 mt-4">
            <button (click)="processAdjust()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Confirm</button>
            <button (click)="showAdjustModal = false" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class InventoryComponent implements OnInit {
  items: any[] = [];
  lowStockItems: any[] = [];
  searchTerm = '';

  showAddModal = false;
  showAdjustModal = false;
  adjustItem: any = null;
  adjustType = 'add';
  adjustQty = 0;
  adjustReason = '';

  addForm: any = { name: '', unit: 'kg', category: '', currentStock: 0, reorderLevel: 10, avgPurchasePrice: 0 };

  get filteredItems() {
    if (!this.searchTerm) return this.items;
    const s = this.searchTerm.toLowerCase();
    return this.items.filter(i => i.name?.toLowerCase().includes(s) || i.category?.toLowerCase().includes(s));
  }

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadData(); }

  loadData() {
    this.api.get('/inventory').subscribe((r: any) => {
      if (r.success) {
        this.items = r.data;
        this.lowStockItems = this.items.filter(i => i.currentStock <= i.reorderLevel);
      }
    });
  }

  openAddModal() {
    this.addForm = { name: '', unit: 'kg', category: '', currentStock: 0, reorderLevel: 10, avgPurchasePrice: 0 };
    this.showAddModal = true;
  }

  saveNewItem() {
    if (!this.addForm.name) return;
    this.api.post('/inventory', this.addForm).subscribe({
      next: () => { this.showAddModal = false; this.loadData(); },
      error: (e) => alert(e.error?.message || 'Failed'),
    });
  }

  openAdjustModal(item: any) {
    this.adjustItem = item;
    this.adjustType = 'add';
    this.adjustQty = 0;
    this.adjustReason = '';
    this.showAdjustModal = true;
  }

  processAdjust() {
    if (this.adjustQty <= 0) return;
    this.api.post('/inventory/adjust', {
      itemId: this.adjustItem._id,
      quantity: this.adjustQty,
      reason: this.adjustReason,
      type: this.adjustType,
    }).subscribe({
      next: () => { this.showAdjustModal = false; this.loadData(); },
      error: (e) => alert(e.error?.message || 'Failed'),
    });
  }
}