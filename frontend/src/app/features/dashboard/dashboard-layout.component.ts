import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/components/header/header.component';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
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
  `
})
export class DashboardLayoutComponent {}
