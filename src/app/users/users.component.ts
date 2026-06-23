import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">Staff Management</h2>
        <button (click)="openAddModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">+ Add Staff</button>
      </div>

      <!-- Staff Table -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50">
            <tr>
              <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Name</th>
              <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Phone</th>
              <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Email</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Role</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th class="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users" class="border-t border-slate-100 hover:bg-slate-50 transition">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold">
                    {{ user.name?.charAt(0) }}
                  </div>
                  <span class="font-medium text-sm text-slate-800">{{ user.name }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-slate-600">{{ user.phone }}</td>
              <td class="px-4 py-3 text-sm text-slate-500">{{ user.email || '-' }}</td>
              <td class="px-4 py-3 text-center">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  [class]="getRoleClass(user.role)">
                  {{ user.role?.replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  [class]="user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <button (click)="editUser(user)" class="text-emerald-600 hover:text-emerald-800 text-sm font-medium mr-2">Edit</button>
                <button (click)="deactivateUser(user._id)" class="text-red-400 hover:text-red-600 text-sm">Deactivate</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="users.length === 0" class="text-center py-12 text-slate-400">No staff members found</div>
      </div>

      <!-- Add/Edit Modal -->
      <div *ngIf="showModal" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-96 shadow-xl">
          <h3 class="font-bold text-lg mb-4">{{ editingUser ? 'Edit Staff' : 'Add New Staff' }}</h3>
          <div class="space-y-3">
            <div>
              <label class="text-xs text-slate-500">Full Name</label>
              <input [(ngModel)]="form.name" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Phone Number</label>
              <input [(ngModel)]="form.phone" type="tel" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Email</label>
              <input [(ngModel)]="form.email" type="email" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="text-xs text-slate-500">Role</label>
              <select [(ngModel)]="form.role" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="manager">Manager</option>
                <option value="cashier">Cashier</option>
                <option value="kitchen">Kitchen Staff</option>
                <option value="waiter">Waiter</option>
                <option value="delivery">Delivery Coordinator</option>
              </select>
            </div>
            <div *ngIf="!editingUser">
              <label class="text-xs text-slate-500">Password</label>
              <input [(ngModel)]="form.password" type="password" class="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
          </div>
          <div class="flex gap-2 mt-4">
            <button (click)="saveUser()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Save</button>
            <button (click)="closeModal()" class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  showModal = false;
  editingUser: any = null;
  form: any = { name: '', phone: '', email: '', role: 'cashier', password: '' };

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.api.get('/users').subscribe((r: any) => { if (r.success) this.users = r.data; });
  }

  openAddModal() {
    this.editingUser = null;
    this.form = { name: '', phone: '', email: '', role: 'cashier', password: '' };
    this.showModal = true;
  }

  editUser(user: any) {
    this.editingUser = user;
    this.form = { name: user.name, phone: user.phone, email: user.email, role: user.role, password: '' };
    this.showModal = true;
  }

  closeModal() { this.showModal = false; this.editingUser = null; }

  saveUser() {
    if (!this.form.name || !this.form.phone) return;
    const obs = this.editingUser
      ? this.api.put(`/users/${this.editingUser._id}`, this.form)
      : this.api.post('/users', this.form);
    obs.subscribe({
      next: () => { this.closeModal(); this.loadUsers(); },
      error: (e) => alert(e.error?.message || 'Failed to save'),
    });
  }

  deactivateUser(id: string) {
    if (confirm('Deactivate this staff member?')) {
      this.api.delete(`/users/${id}`).subscribe(() => this.loadUsers());
    }
  }

  getRoleClass(role: string): string {
    const classes: any = {
      owner: 'bg-purple-100 text-purple-700',
      manager: 'bg-blue-100 text-blue-700',
      cashier: 'bg-emerald-100 text-emerald-700',
      kitchen: 'bg-amber-100 text-amber-700',
      waiter: 'bg-cyan-100 text-cyan-700',
      delivery: 'bg-pink-100 text-pink-700',
    };
    return classes[role] || 'bg-slate-100 text-slate-700';
  }
}