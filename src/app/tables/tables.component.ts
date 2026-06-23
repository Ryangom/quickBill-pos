import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Table Management</h2>
        <button (click)="addTable()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">+ Add Table</button>
      </div>

      <!-- Legend -->
      <div class="flex gap-4 text-sm">
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-emerald-500"></span> Available</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-red-500"></span> Occupied</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-amber-500"></span> Reserved</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-blue-500"></span> Cleaning</span>
      </div>

      <!-- Floor Plan Grid -->
      <div class="bg-white rounded-xl border border-slate-200 p-8 min-h-[500px] relative">
        <div class="grid grid-cols-5 gap-6">
          <div *ngFor="let table of tables" (click)="selectTable(table)"
            class="aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-105 border-2 shadow-sm"
            [class]="getTableClasses(table.status)">
            <span class="text-2xl font-bold">{{ table.name }}</span>
            <span class="text-xs mt-1 opacity-75">{{ table.capacity }} seats</span>
            <span *ngIf="table.activeOrder" class="text-[10px] mt-1 px-2 py-0.5 bg-white/30 rounded-full">
              #{{ table.activeOrder.orderNumber }}
            </span>
            <button (click)="deleteTable(table._id); $event.stopPropagation()"
              class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 hover:opacity-100 transition group-hover:opacity-100">✕</button>
          </div>
        </div>
      </div>

      <!-- Table Details -->
      <div *ngIf="selectedTable" class="bg-white rounded-xl border border-slate-200 p-6">
        <h3 class="font-semibold text-slate-800 mb-4">Table: {{ selectedTable.name }}</h3>
        <div class="grid grid-cols-4 gap-4">
          <div>
            <label class="text-xs text-slate-500">Name</label>
            <input [(ngModel)]="selectedTable.name" class="w-full px-3 py-2 border rounded-lg text-sm outline-none mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">Capacity</label>
            <input [(ngModel)]="selectedTable.capacity" type="number" class="w-full px-3 py-2 border rounded-lg text-sm outline-none mt-1">
          </div>
          <div>
            <label class="text-xs text-slate-500">Status</label>
            <select [(ngModel)]="selectedTable.status" class="w-full px-3 py-2 border rounded-lg text-sm outline-none mt-1">
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
              <option value="cleaning">Cleaning</option>
            </select>
          </div>
          <div class="flex items-end">
            <button (click)="saveTable()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Save</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TablesComponent implements OnInit {
  tables: any[] = [];
  selectedTable: any = null;

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadTables(); }

  loadTables() {
    this.api.get('/tables').subscribe((r: any) => { if (r.success) this.tables = r.data; });
  }

  selectTable(table: any) { this.selectedTable = { ...table }; }

  addTable() {
    const name = 'T' + (this.tables.length + 1);
    this.api.post('/tables', { name, capacity: 4, positionX: 0, positionY: 0 }).subscribe(() => this.loadTables());
  }

  saveTable() {
    if (!this.selectedTable) return;
    this.api.put(`/tables/${this.selectedTable._id}`, {
      name: this.selectedTable.name,
      capacity: this.selectedTable.capacity,
      status: this.selectedTable.status,
    }).subscribe(() => this.loadTables());
  }

  deleteTable(id: string) {
    if (confirm('Delete this table?')) this.api.delete(`/tables/${id}`).subscribe(() => this.loadTables());
  }

  getTableClasses(status: string): string {
    const classes: any = {
      available: 'bg-emerald-50 border-emerald-400 text-emerald-800',
      occupied: 'bg-red-50 border-red-400 text-red-800',
      reserved: 'bg-amber-50 border-amber-400 text-amber-800',
      cleaning: 'bg-blue-50 border-blue-400 text-blue-800',
    };
    return classes[status] || classes.available;
  }
}