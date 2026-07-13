import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, CommonModule],
  template: `
    <div class="flex h-screen w-screen overflow-hidden bg-slate-50">
      <!-- Fixed Sidebar -->
      <app-sidebar class="h-full flex-shrink-0 no-print"></app-sidebar>

      <!-- Main Workspace -->
      <div class="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        <!-- Header -->
        <app-header class="no-print"></app-header>

        <!-- Content Area -->
        <main class="flex-1 overflow-y-auto p-8 print-container">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>

    <!-- Inactivity warning modal -->
    <div *ngIf="showInactivityModal()" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 no-print">
      <div class="bg-white border border-slate-900 rounded-lg p-6 max-w-sm w-full shadow-lg space-y-4 text-center">
        <div class="flex flex-col items-center gap-2">
          <!-- Warning Icon -->
          <svg class="h-12 w-12 text-amber-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 class="font-bold text-slate-900 text-sm mt-2">¿Sigues en el sistema?</h3>
        </div>
        <p class="text-xs text-slate-600 leading-normal">
          Se ha detectado inactividad. La sesión se cerrará automáticamente en <strong class="text-rose-600 font-bold font-mono text-sm">{{ countdownSeconds() }}</strong> segundos por motivos de seguridad.
        </p>
        <div class="pt-2">
          <button 
            type="button" 
            (click)="keepSessionAlive()" 
            class="w-full py-2 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold uppercase cursor-pointer border-0 transition-colors shadow-xs"
          >
            Sí, seguir en el sistema
          </button>
        </div>
      </div>
    </div>
  `
})
export class DashboardLayoutComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly uiService = inject(UiService);
  private readonly router = inject(Router);

  // Inactivity configurations (in milliseconds/seconds)
  private readonly INACTIVITY_TIME = 10 * 60 * 1000; // 10 minutes
  private readonly COUNTDOWN_START = 60; // 60 seconds (1 minute)

  // Timer states
  readonly showInactivityModal = signal(false);
  readonly countdownSeconds = signal(60);

  private inactivityTimerId: any = null;
  private countdownIntervalId: any = null;

  // Track event listener references for cleanup
  private activityEvents = ['mousemove', 'mousedown', 'keypress', 'scroll', 'click', 'touchstart'];
  private boundResetTimer = this.resetInactivityTimer.bind(this);

  ngOnInit(): void {
    this.startInactivityTimer();
    this.registerActivityListeners();
  }

  ngOnDestroy(): void {
    this.clearAllTimers();
    this.unregisterActivityListeners();
  }

  private startInactivityTimer(): void {
    this.clearInactivityTimer();
    this.inactivityTimerId = setTimeout(() => {
      this.promptInactivityWarning();
    }, this.INACTIVITY_TIME);
  }

  private resetInactivityTimer(): void {
    // If warning modal is already shown, do not reset timer upon general background activity
    if (this.showInactivityModal()) return;
    this.startInactivityTimer();
  }

  private promptInactivityWarning(): void {
    this.unregisterActivityListeners(); // Stop resetting while warning is shown
    this.showInactivityModal.set(true);
    this.countdownSeconds.set(this.COUNTDOWN_START);

    this.countdownIntervalId = setInterval(() => {
      const current = this.countdownSeconds();
      if (current <= 1) {
        this.clearAllTimers();
        this.logoutDueToInactivity();
      } else {
        this.countdownSeconds.set(current - 1);
      }
    }, 1000);
  }

  keepSessionAlive(): void {
    this.clearAllTimers();
    this.showInactivityModal.set(false);
    this.registerActivityListeners(); // Re-register activity listeners
    this.startInactivityTimer(); // Start 10-minute timer again
  }

  private logoutDueToInactivity(): void {
    this.showInactivityModal.set(false);
    this.uiService.showToast('Sesión cerrada automáticamente por inactividad.', 'info');
    
    // Perform clean logout
    this.uiService.showLoading();
    this.authService.logout();
    setTimeout(() => {
      window.location.reload();
    }, 800);
  }

  private registerActivityListeners(): void {
    this.activityEvents.forEach(event => {
      window.addEventListener(event, this.boundResetTimer, { passive: true });
    });
  }

  private unregisterActivityListeners(): void {
    this.activityEvents.forEach(event => {
      window.removeEventListener(event, this.boundResetTimer);
    });
  }

  private clearInactivityTimer(): void {
    if (this.inactivityTimerId) {
      clearTimeout(this.inactivityTimerId);
      this.inactivityTimerId = null;
    }
  }

  private clearCountdownInterval(): void {
    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
      this.countdownIntervalId = null;
    }
  }

  private clearAllTimers(): void {
    this.clearInactivityTimer();
    this.clearCountdownInterval();
  }
}
