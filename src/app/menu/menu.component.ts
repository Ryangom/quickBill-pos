import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Menu Management</h2>
        <button (click)="showAddCategory = true" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition">+ Add Category</button>
      </div>

      <!-- Add Category Modal -->
      <div *ngIf="showAddCategory" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-96 shadow-xl">
          <h3 class="font-bold text-lg mb-4">Add Category</h3>
          <input [(ngModel)]="newCatName" placeholder="Category name" class="w-full px-3 py-2.5 border rounded-lg mb-3 outline-none focus:ring-2 focus:ring-emerald-500">
          <input [(ngModel)]="newCatNameBn" placeholder="বাংলায় নাম (optional)" class="w-full px-3 py-2.5 border rounded-lg mb-4 outline-none focus:ring-2 focus:ring-emerald-500">
          <div class="flex gap-2">
            <button (click)="addCategory()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Add</button>
            <button (click)="showAddCategory = false" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Add Item Modal -->
      <div *ngIf="showAddItem" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-auto">
        <div class="bg-white rounded-2xl p-6 w-[500px] shadow-xl my-8">
          <h3 class="font-bold text-lg mb-4">{{ editingItem ? 'Edit' : 'Add' }} Menu Item</h3>
          <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2">
              <label class="text-xs text-slate-500">Name (English)</label>
              <input [(ngModel)]="itemForm.name" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div class="col-span-2">
              <label class="text-xs text-slate-500">Name (Bangla)</label>
              <input [(ngModel)]="itemForm.nameBn" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Category</label>
              <select [(ngModel)]="itemForm.categoryId" class="w-full px-3 py-2 border rounded-lg outline-none">
                <option *ngFor="let c of categories" [value]="c._id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-slate-500">VAT Rate</label>
              <select [(ngModel)]="itemForm.vatRate" class="w-full px-3 py-2 border rounded-lg outline-none">
                <option [value]="15">15%</option>
                <option [value]="7.5">7.5%</option>
                <option [value]="5">5%</option>
                <option [value]="0">Zero Rated</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-slate-500">Selling Price (৳)</label>
              <input [(ngModel)]="itemForm.price" type="number" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Cost Price (৳)</label>
              <input [(ngModel)]="itemForm.costPrice" type="number" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div class="col-span-2">
              <label class="text-xs text-slate-500">Description</label>
              <textarea [(ngModel)]="itemForm.description" rows="2" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
            </div>
            <div>
              <label class="text-xs text-slate-500">Prep Time (min)</label>
              <input [(ngModel)]="itemForm.preparationTimeMinutes" type="number" class="w-full px-3 py-2 border rounded-lg outline-none">
            </div>
            <div class="flex items-end">
              <label class="flex items-center gap-2 text-sm">
                <input type="checkbox" [(ngModel)]="itemForm.isPopular" class="rounded"> Popular
              </label>
            </div>
          </div>
          <div class="flex gap-2 mt-4">
            <button (click)="saveItem()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg text-sm font-medium">Save Item</button>
            <button (click)="closeItemModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Categories + Items -->
      <div class="grid grid-cols-4 gap-6">
        <!-- Categories Sidebar -->
        <div class="space-y-1">
          <button (click)="selectedCat = ''"
            [class]="!selectedCat ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-transparent text-slate-600 hover:bg-slate-50'"
            class="w-full text-left px-3 py-2 rounded-lg text-sm font-medium border-l-4 transition">
            All Items ({{ allItems.length }})
          </button>
          <button *ngFor="let c of categories" (click)="selectedCat = c._id"
            [class]="selectedCat === c._id ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-transparent text-slate-600 hover:bg-slate-50'"
            class="w-full text-left px-3 py-2 rounded-lg text-sm font-medium border-l-4 transition flex justify-between">
            <span>{{ c.name }}</span>
            <span class="text-xs text-slate-400">{{ getItemCount(c._id) }}</span>
          </button>
        </div>

        <!-- Items Table -->
        <div class="col-span-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="p-4 border-b border-slate-200 flex items-center justify-between">
            <input [(ngModel)]="searchTerm" placeholder="Search items..." class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 w-64">
            <button (click)="openAddItem()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">+ Add Item</button>
          </div>
          <table class="w-full">
            <thead class="bg-slate-50">
              <tr>
                <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Item</th>
                <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Category</th>
                <th class="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Price</th>
                <th class="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Cost</th>
                <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">VAT</th>
                <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of filteredItems" class="border-t border-slate-100 hover:bg-slate-50 transition">
                <td class="px-4 py-3">
                  <p class="font-medium text-sm text-slate-800">{{ item.name }}</p>
                  <p *ngIf="item.nameBn" class="text-xs text-slate-400">{{ item.nameBn }}</p>
                  <div class="flex gap-1 mt-1">
                    <span *ngIf="item.hasVariants" class="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[10px] rounded font-medium">VARIANTS</span>
                    <span *ngIf="item.isPopular" class="px-1.5 py-0.5 bg-amber-100 text-amber-600 text-[10px] rounded font-medium">POPULAR</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-slate-600">{{ item.categoryId?.name }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-slate-800 text-right">৳{{ item.price }}</td>
                <td class="px-4 py-3 text-sm text-slate-500 text-right">৳{{ item.costPrice || 0 }}</td>
                <td class="px-4 py-3 text-sm text-center">{{ item.vatRate }}%</td>
                <td class="px-4 py-3 text-center">
                  <button (click)="toggleAvailability(item)" class="px-2 py-1 rounded-full text-[10px] font-bold"
                    [class]="item.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                    {{ item.isAvailable ? 'Available' : 'Sold Out' }}
                  </button>
                </td>
                <td class="px-4 py-3 text-center">
                  <button (click)="editItem(item)" class="text-slate-400 hover:text-emerald-600 mr-2">
                    <svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="filteredItems.length === 0" class="text-center py-12 text-slate-400">No items found</div>
        </div>
      </div>
    </div>
  `
})
export class MenuComponent implements OnInit {
  categories: any[] = [];
  allItems: any[] = [];
  selectedCat = '';
  searchTerm = '';
  showAddCategory = false;
  showAddItem = false;
  editingItem: any = null;
  newCatName = '';
  newCatNameBn = '';
  itemForm: any = { name: '', nameBn: '', description: '', categoryId: '', price: 0, costPrice: 0, vatRate: 15, preparationTimeMinutes: 15, isPopular: false };

  get filteredItems() {
    let items = this.allItems;
    if (this.selectedCat) items = items.filter(i => i.categoryId?._id === this.selectedCat);
    if (this.searchTerm) items = items.filter(i => i.name?.toLowerCase().includes(this.searchTerm.toLowerCase()));
    return items;
  }

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadData(); }

  loadData() {
    this.api.get('/menu/categories').subscribe((r: any) => { if (r.success) this.categories = r.data; });
    this.api.get('/menu/items').subscribe((r: any) => { if (r.success) this.allItems = r.data; });
  }

  getItemCount(catId: string): number { return this.allItems.filter(i => i.categoryId?._id === catId).length; }

  addCategory() {
    if (!this.newCatName) return;
    this.api.post('/menu/categories', { name: this.newCatName, nameBn: this.newCatNameBn, sortOrder: this.categories.length + 1 }).subscribe({
      next: () => { this.showAddCategory = false; this.newCatName = ''; this.newCatNameBn = ''; this.loadData(); },
      error: (e) => alert(e.error?.message || 'Failed to add category'),
    });
  }

  openAddItem() {
    this.editingItem = null;
    this.itemForm = { name: '', nameBn: '', description: '', categoryId: this.categories[0]?._id || '', price: 0, costPrice: 0, vatRate: 15, preparationTimeMinutes: 15, isPopular: false };
    this.showAddItem = true;
  }

  editItem(item: any) {
    this.editingItem = item;
    this.itemForm = { ...item, categoryId: item.categoryId?._id };
    this.showAddItem = true;
  }

  closeItemModal() { this.showAddItem = false; this.editingItem = null; }

  saveItem() {
    if (!this.itemForm.name) return;
    const obs = this.editingItem
      ? this.api.put(`/menu/items/${this.editingItem._id}`, this.itemForm)
      : this.api.post('/menu/items', this.itemForm);
    obs.subscribe({
      next: () => { this.closeItemModal(); this.loadData(); },
      error: (e) => alert(e.error?.message || 'Failed to save item'),
    });
  }

  toggleAvailability(item: any) {
    this.api.patch(`/menu/items/${item._id}/toggle-availability`, {}).subscribe(() => this.loadData());
  }
}