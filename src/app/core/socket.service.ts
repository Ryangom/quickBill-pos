import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;

  constructor(private auth: AuthService) {}

  connect() {
    if (this.socket?.connected) return;
    this.socket = io('http://localhost:3000', { transports: ['websocket'] });

    this.socket.on('connect', () => {
      if (this.auth.tenant) {
        this.socket!.emit('join:tenant', this.auth.tenant.id);
      }
    });
  }

  disconnect() { this.socket?.disconnect(); this.socket = null; }

  on(event: string, callback: (...args: any[]) => void) {
    this.socket?.on(event, callback);
    return () => { this.socket?.off(event, callback); };
  }

  emit(event: string, data?: any) { this.socket?.emit(event, data); }
}