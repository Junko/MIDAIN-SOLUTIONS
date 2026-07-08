import { Injectable, signal } from '@angular/core';

export interface ToastData {
  message: string;
  type: 'success' | 'error' | 'info';
  visible: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UiService {
  readonly toast = signal<ToastData>({ message: '', type: 'success', visible: false });
  readonly isLoading = signal<boolean>(false);

  showToast(message: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.toast.set({ message, type, visible: true });
    setTimeout(() => {
      this.toast.update(t => ({ ...t, visible: false }));
    }, 3500);
  }

  showLoading(): void {
    this.isLoading.set(true);
  }

  hideLoading(): void {
    this.isLoading.set(false);
  }
}
