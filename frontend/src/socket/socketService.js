import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.statusListeners = new Set();
    this.connectionStatus = 'disconnected'; // 'connected' | 'connecting' | 'disconnected'
  }

  connect() {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    const token = localStorage.getItem('smokerx_token');
    let guest = null;
    try {
      const storedGuest = localStorage.getItem('smokerx_guest');
      if (storedGuest) guest = JSON.parse(storedGuest);
    } catch {}

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;

    this.connectionStatus = 'connecting';
    this.notifyStatusChange();

    this.socket = io(socketUrl, {
      auth: {
        token,
        guest,
      },
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected to server, id:', this.socket.id);
      this.connectionStatus = 'connected';
      this.notifyStatusChange();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected from server:', reason);
      this.connectionStatus = 'disconnected';
      this.notifyStatusChange();
    });

    this.socket.on('connect_error', (error) => {
      console.warn('[Socket] Connection error:', error.message);
      this.connectionStatus = 'disconnected';
      this.notifyStatusChange();
    });

    this.socket.io.on('reconnect_attempt', () => {
      this.connectionStatus = 'connecting';
      this.notifyStatusChange();
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionStatus = 'disconnected';
      this.notifyStatusChange();
    }
  }

  getSocket() {
    if (!this.socket) {
      return this.connect();
    }
    return this.socket;
  }

  subscribeStatus(listener) {
    this.statusListeners.add(listener);
    listener(this.connectionStatus);
    return () => this.statusListeners.delete(listener);
  }

  notifyStatusChange() {
    this.statusListeners.forEach((listener) => {
      try {
        listener(this.connectionStatus);
      } catch {}
    });
  }
}

export const socketService = new SocketService();
