import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-6 font-sans pb-16 relative">
      <!-- Header -->
      <div>
        <h1 class="text-xl font-bold text-slate-900 tracking-tight">Mi Perfil</h1>
        <p class="text-xs text-slate-500 mt-1">
          Visualice y actualice los datos de su cuenta de usuario.
        </p>
      </div>

      <!-- 1. Vista de Detalles de Usuario (Read-Only) -->
      <div *ngIf="!isEditing()" class="w-full bg-white border border-slate-200 rounded-lg p-8 shadow-sm space-y-6">
        <div class="border-b border-slate-200 pb-2 flex justify-between items-center">
          <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">Detalles de la Cuenta</h2>
          <span [class]="getRoleBadgeClass()">
            {{ getRoleLabel() }}
          </span>
        </div>

        <div class="space-y-4">
          <!-- Nombre -->
          <div>
            <span class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Nombre Completo</span>
            <span class="text-slate-900 font-semibold text-sm block">{{ authService.currentUser()?.nombre }}</span>
          </div>

          <!-- Correo -->
          <div>
            <span class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Correo Electrónico</span>
            <span class="text-slate-900 font-mono font-semibold text-xs block">{{ authService.currentUser()?.correo }}</span>
          </div>

          <!-- Especialidad (only if doctor) -->
          <div *ngIf="authService.currentUser()?.especialidad">
            <span class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Especialidad Médica</span>
            <span class="text-slate-900 font-semibold text-xs block">{{ authService.currentUser()?.especialidad }}</span>
          </div>

          <!-- Fecha Registro -->
          <div>
            <span class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha de Registro</span>
            <span class="text-slate-900 font-mono font-semibold text-xs block">{{ authService.currentUser()?.fechaRegistro }}</span>
          </div>
        </div>

        <!-- Footer actions -->
        <div class="border-t border-slate-100 pt-4 flex justify-end">
          <button 
            type="button"
            (click)="startEditing()"
            class="px-4 py-2 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Editar Perfil
          </button>
        </div>
      </div>

      <!-- 2. Vista de Modificación de Datos (Editable Form) -->
      <div *ngIf="isEditing()" class="w-full bg-white border border-slate-200 rounded-lg p-8 shadow-sm space-y-6">
        <div class="border-b border-slate-200 pb-2 flex justify-between items-center">
          <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">Modificar Datos</h2>
          <span [class]="getRoleBadgeClass()">
            {{ getRoleLabel() }}
          </span>
        </div>

        <form [formGroup]="profileForm" (submit)="onSubmit()" class="space-y-4">
          <!-- Nombre -->
          <div>
            <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nombre Completo *
            </label>
            <input 
              type="text" 
              formControlName="nombre"
              class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
            />
            <div *ngIf="profileForm.get('nombre')?.touched && profileForm.get('nombre')?.invalid" class="text-rose-600 text-[10px] font-semibold mt-1">
              El nombre completo es requerido.
            </div>
          </div>

          <!-- Correo -->
          <div>
            <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Correo Electrónico *
            </label>
            <input 
              type="email" 
              formControlName="correo"
              class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
            />
            <div *ngIf="profileForm.get('correo')?.touched && profileForm.get('correo')?.invalid" class="text-rose-600 text-[10px] font-semibold mt-1">
              <span *ngIf="profileForm.get('correo')?.errors?.['required']">El correo electrónico es requerido.</span>
              <span *ngIf="profileForm.get('correo')?.errors?.['email']">Ingrese un correo electrónico válido.</span>
            </div>
          </div>

          <!-- Especialidad (Readonly, only if doctor) -->
          <div *ngIf="authService.currentUser()?.especialidad">
            <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Especialidad Médica
            </label>
            <input 
              type="text" 
              [value]="authService.currentUser()?.especialidad"
              readonly
              class="w-full px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-md text-xs font-semibold text-slate-600 cursor-not-allowed focus:outline-none"
            />
          </div>

          <!-- Password fields -->
          <div class="border-t border-slate-200 pt-4 mt-2 space-y-4">
            <div class="flex justify-between items-center">
              <h3 class="text-xs font-bold text-slate-800">Contraseña de Acceso</h3>
              <button 
                *ngIf="!isPasswordUnlocked()"
                type="button"
                (click)="openPasswordConfirmModal()"
                class="px-2.5 py-1 border border-[#0c406b] hover:bg-slate-50 text-[#0c406b] rounded text-[10px] font-bold uppercase transition-colors cursor-pointer"
              >
                Modificar Contraseña
              </button>
            </div>

            <!-- Validation/Feedback Info in Password Section -->
            <div *ngIf="isPasswordSaved()" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 p-2 rounded font-bold">
              ¡Nueva contraseña ingresada y lista! Recuerde hacer clic en el botón "Guardar Cambios" abajo para aplicarla.
            </div>
            
            <div *ngIf="passwordValidationErrorMessage()" class="text-[10px] text-rose-700 bg-rose-50 border border-rose-300 p-2 rounded font-bold">
              {{ passwordValidationErrorMessage() }}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nueva Contraseña
                </label>
                <div class="relative">
                  <input 
                    [type]="(isPasswordUnlocked() && showPass()) ? 'text' : 'password'" 
                    formControlName="contrasena"
                    placeholder="••••••••"
                    class="w-full pl-3 pr-10 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                  />
                  <button 
                    type="button"
                    *ngIf="isPasswordUnlocked()"
                    (click)="showPass.set(!showPass())"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer border-0 bg-transparent z-10"
                  >
                    <svg *ngIf="!showPass()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <svg *ngIf="showPass()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  </button>
                </div>
                <div *ngIf="profileForm.get('contrasena')?.touched && profileForm.get('contrasena')?.invalid && isPasswordUnlocked()" class="text-rose-600 text-[10px] font-semibold mt-1">
                  La contraseña debe tener al menos 6 caracteres.
                </div>
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Confirmar Contraseña
                </label>
                <div class="relative">
                  <input 
                    [type]="(isPasswordUnlocked() && showConfirmPass()) ? 'text' : 'password'" 
                    formControlName="confirmarContrasena"
                    placeholder="••••••••"
                    class="w-full pl-3 pr-10 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                  />
                  <button 
                    type="button"
                    *ngIf="isPasswordUnlocked()"
                    (click)="showConfirmPass.set(!showConfirmPass())"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer border-0 bg-transparent z-10"
                  >
                    <svg *ngIf="!showConfirmPass()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <svg *ngIf="showConfirmPass()" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  </button>
                </div>
                <div *ngIf="profileForm.get('confirmarContrasena')?.touched && profileForm.get('confirmarContrasena')?.errors?.['mismatch'] && isPasswordUnlocked()" class="text-rose-600 text-[10px] font-semibold mt-1">
                  Las contraseñas no coinciden.
                </div>
              </div>
            </div>

            <!-- Inline controls for password modification -->
            <div *ngIf="isPasswordUnlocked()" class="flex justify-end gap-2 pt-1">
              <button 
                type="button"
                (click)="cancelNewPassword()"
                class="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-[10px] font-bold text-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button"
                (click)="saveNewPassword()"
                class="px-2.5 py-1 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-[10px] font-bold uppercase transition-colors cursor-pointer"
              >
                Grabar
              </button>
            </div>
          </div>

          <!-- Save Button Footer -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end gap-3">
            <button 
              type="button"
              (click)="cancelEditing()"
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              [disabled]="profileForm.invalid || isPasswordUnlocked()"
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded text-xs font-bold uppercase transition-colors cursor-pointer"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>

      <!-- Confirmation Modal -->
      <div *ngIf="showConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-[#0c406b] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Guardar Cambios</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea guardar los cambios realizados?
          </p>
          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelSave()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmSave()" 
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>

      <!-- Password Unlock Confirmation Modal -->
      <div *ngIf="showPasswordConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-[#0c406b] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Modificar Contraseña</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea modificar su contraseña actual? Al presionar Aceptar se habilitará la edición de los campos.
          </p>
          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelUnlockPassword()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmUnlockPassword()" 
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class UserProfileComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly uiService = inject(UiService);

  profileForm!: FormGroup;
  showConfirmModal = signal(false);
  isEditing = signal(false);

  showPass = signal(false);
  showConfirmPass = signal(false);

  // Password modify workflow signals
  isPasswordUnlocked = signal(false);
  showPasswordConfirmModal = signal(false);
  passwordValidationErrorMessage = signal<string | null>(null);
  isPasswordSaved = signal(false);

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    const user = this.authService.currentUser();
    this.profileForm = this.fb.group({
      nombre: [user?.nombre || '', Validators.required],
      correo: [user?.correo || '', [Validators.required, Validators.email]],
      contrasena: [{ value: '••••••••', disabled: true }, [Validators.minLength(6)]],
      confirmarContrasena: [{ value: '••••••••', disabled: true }]
    }, { validators: this.passwordMatchValidator });
    
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
    this.showPass.set(false);
    this.showConfirmPass.set(false);
  }

  private passwordMatchValidator(g: FormGroup) {
    const pass = g.get('contrasena')?.value || '';
    const confirmPass = g.get('confirmarContrasena')?.value || '';
    const confirmControl = g.get('confirmarContrasena');
    
    if (pass === '••••••••' || confirmPass === '••••••••') {
      return null;
    }
    
    if (pass !== confirmPass) {
      confirmControl?.setErrors({ mismatch: true });
    } else {
      if (confirmControl?.hasError('mismatch')) {
        confirmControl.setErrors(null);
      }
    }
    return null;
  }

  getRoleLabel(): string {
    const rol = this.authService.currentUser()?.rol;
    if (rol === 'superadmin') return 'Superadmin';
    if (rol === 'admin') return 'Administrador';
    return 'Doctor';
  }

  getRoleBadgeClass(): string {
    const rol = this.authService.currentUser()?.rol;
    if (rol === 'superadmin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-100';
    if (rol === 'admin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100';
    return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-100';
  }

  startEditing(): void {
    this.initForm();
    this.isEditing.set(true);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;
    if (this.isPasswordUnlocked()) {
      this.uiService.showToast('Por favor, grabe ("Grabar") o cancele el cambio de contraseña antes de guardar el perfil.', 'error');
      return;
    }
    this.showConfirmModal.set(true);
  }

  cancelSave(): void {
    this.showConfirmModal.set(false);
  }

  openPasswordConfirmModal(): void {
    this.showPasswordConfirmModal.set(true);
  }

  confirmUnlockPassword(): void {
    this.showPasswordConfirmModal.set(false);
    this.profileForm.get('contrasena')?.setValue('');
    this.profileForm.get('confirmarContrasena')?.setValue('');
    this.profileForm.get('contrasena')?.enable();
    this.profileForm.get('confirmarContrasena')?.enable();
    this.isPasswordUnlocked.set(true);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
  }

  cancelUnlockPassword(): void {
    this.showPasswordConfirmModal.set(false);
  }

  saveNewPassword(): void {
    this.passwordValidationErrorMessage.set(null);
    const pass = this.profileForm.get('contrasena')?.value || '';
    const confirmPass = this.profileForm.get('confirmarContrasena')?.value || '';

    if (!pass) {
      this.passwordValidationErrorMessage.set('La nueva contraseña no puede estar vacía.');
      return;
    }
    if (pass.length < 6) {
      this.passwordValidationErrorMessage.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (pass !== confirmPass) {
      this.passwordValidationErrorMessage.set('Las contraseñas no coinciden.');
      return;
    }

    this.profileForm.get('contrasena')?.disable();
    this.profileForm.get('confirmarContrasena')?.disable();
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(true);
  }

  cancelNewPassword(): void {
    this.profileForm.get('contrasena')?.setValue('••••••••');
    this.profileForm.get('confirmarContrasena')?.setValue('••••••••');
    this.profileForm.get('contrasena')?.disable();
    this.profileForm.get('confirmarContrasena')?.disable();
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
  }

  confirmSave(): void {
    this.showConfirmModal.set(false);
    const user = this.authService.currentUser();
    if (!user) return;

    const rawVal = this.profileForm.getRawValue();
    const passVal = (rawVal.contrasena && rawVal.contrasena !== '••••••••') ? rawVal.contrasena : undefined;

    this.uiService.showLoading();
    this.authService.updateSystemUserProfile(
      user.id,
      rawVal.nombre,
      rawVal.correo,
      passVal
    ).subscribe({
      next: () => {
        this.uiService.hideLoading();
        this.uiService.showToast('Perfil actualizado exitosamente.', 'success');
        this.initForm();
        setTimeout(() => {
          this.isEditing.set(false);
        }, 1500);
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al actualizar perfil:', err);
        this.uiService.showToast(err.error?.message || 'Error al intentar actualizar el perfil.', 'error');
      }
    });
  }
}
