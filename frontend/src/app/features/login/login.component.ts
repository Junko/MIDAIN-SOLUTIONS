import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <div class="min-h-screen flex items-center justify-center p-6 bg-slate-100 font-sans relative overflow-hidden">
      <!-- Split Screen Modal Card -->
      <div class="w-full max-w-4xl bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden flex flex-col md:flex-row z-10 min-h-[500px]">
        
        <!-- Left Side: Visual / Graphic (Split Screen) -->
        <div class="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#0c406b] via-[#093052] to-[#082849] text-white p-12 flex-col justify-center items-center relative overflow-hidden">
          <div class="absolute -top-20 -left-20 w-48 h-48 rounded-full bg-sky-400/10 blur-2xl"></div>
          <div class="absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-sky-400/15 blur-2xl"></div>

          <!-- Logo image in the center -->
          <div class="text-center z-10 w-full px-4">
            <img src="/logo.png" alt="Corporación MIDAIN SOLUTIONS" class="max-w-full max-h-[300px] object-contain mx-auto" />
          </div>
        </div>

        <!-- Right Side: Login Form (Split Screen) -->
        <div class="w-full md:w-1/2 p-12 flex flex-col justify-center bg-white relative">
          
          <div class="space-y-6">
            <!-- Heading -->
            <div class="text-center space-y-2">
              <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">
                Iniciar Sesión
              </h2>
              <p class="text-xs text-slate-500 font-medium">
                Ingrese sus credenciales de acceso administrativo
              </p>
            </div>

            <!-- Error alert -->
            <div *ngIf="errorMessage()" class="bg-red-50 border-l-4 border-red-400 p-3 rounded-lg animate-slide-down">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <p class="text-xs text-red-700 font-bold leading-normal">{{ errorMessage() }}</p>
                </div>
              </div>
            </div>

            <!-- Form -->
            <form (submit)="onSubmit()" class="space-y-5">
              <div>
                <label for="email" class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                  Correo Electrónico
                </label>
                <div class="mt-1.5 relative rounded-md shadow-xs">
                  <input 
                    id="email" 
                    name="email" 
                    type="email" 
                    required 
                    [(ngModel)]="email"
                    placeholder="correo@hospital.com"
                    class="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label for="password" class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                  Contraseña
                </label>
                <div class="mt-1.5 relative rounded-md shadow-xs">
                  <input 
                    id="password" 
                    name="password" 
                    [type]="showPassword() ? 'text' : 'password'" 
                    required 
                    [(ngModel)]="password"
                    placeholder="••••••••"
                    class="w-full pl-3 pr-10 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all text-slate-900 font-medium"
                  />
                  <button
                    type="button"
                    (click)="togglePassword()"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-slate-400 hover:text-slate-600 focus:outline-none z-10"
                  >
                    <!-- Eye Icon (Show) -->
                    <svg *ngIf="!showPassword()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <!-- Eye Off Icon (Hide) -->
                    <svg *ngIf="showPassword()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  </button>
                </div>
              </div>

              <div class="pt-2">
                <button 
                  type="submit" 
                  class="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-xs text-xs font-bold uppercase tracking-wider text-white bg-[#0c406b] hover:bg-[#082849] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 cursor-pointer transition-colors"
                >
                  Iniciar Sesión
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly uiService = inject(UiService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  errorMessage = signal<string | null>(null);
  showPassword = signal<boolean>(false);

  togglePassword(): void {
    this.showPassword.update(show => !show);
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (!this.email || !this.password) {
      this.errorMessage.set('Por favor, complete todos los campos.');
      return;
    }

    this.uiService.showLoading();
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.uiService.hideLoading();
        this.router.navigate(['/dashboard/paciente']);
      },
      error: (err) => {
        this.uiService.hideLoading();
        this.errorMessage.set(err.error?.message || 'Usuario o contraseña incorrectos.');
      }
    });
  }
}
