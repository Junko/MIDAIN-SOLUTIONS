import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { PacienteService } from '../../core/services/paciente.service';
import { SystemUser } from '../../core/models/paciente.model';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="space-y-6 font-sans relative pb-16">
      <!-- Header (List View) -->
      <div *ngIf="currentView() === 'list'" class="flex justify-between items-center no-print">
        <div>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Gestión de Usuarios del Sistema</h1>
        </div>
        <button 
          (click)="showCreateForm()"
          class="flex items-center gap-2 px-3 py-1.5 bg-[#0c406b] hover:bg-[#082849] border-0 rounded-md text-xs font-bold uppercase text-white transition-colors shadow-xs cursor-pointer"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Usuario
        </button>
      </div>

      <!-- Header (Form View) -->
      <div *ngIf="currentView() === 'form'" class="flex justify-between items-center no-print">
        <div>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">
            {{ isEditMode() ? 'Edición de Usuario' : 'Registro de Nuevo Usuario' }}
          </h1>
          <p class="text-xs text-slate-600 mt-1">
            {{ isEditMode() ? 'Modifique los datos del perfil y rol del usuario.' : 'Cree un nuevo perfil de acceso al sistema.' }}
          </p>
        </div>
        <button 
          (click)="cancelEdit()"
          class="px-3.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Volver al Listado
        </button>
      </div>

      <!-- Filter Controls Card -->
      <div *ngIf="currentView() === 'list'" class="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-4 no-print">
        <div class="max-w-md">
          <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Búsqueda (Nombre, Correo, Especialidad o Rol)
          </label>
          <input 
            type="text" 
            [ngModel]="searchFilter()"
            (ngModelChange)="onSearchChange($event)"
            placeholder="Buscar por nombre, correo, especialidad o rol..."
            class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all text-slate-800 font-medium"
          />
        </div>

        <!-- Filter Helpers -->
        <div class="flex justify-between items-center border-t border-slate-100 pt-3">
          <span class="text-xs text-slate-500 font-medium">
            Se encontraron <strong class="text-slate-700 font-bold">{{ filteredUsers().length }}</strong> usuarios.
          </span>
          <button 
            *ngIf="searchFilter()"
            (click)="clearFilters()"
            class="text-xs text-sky-600 hover:text-sky-700 font-bold flex items-center gap-1 cursor-pointer border-0 bg-transparent"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>

      <!-- LIST VIEW -->
      <div *ngIf="currentView() === 'list'" class="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden flex flex-col">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse dense-table">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200">
                <th class="text-slate-700 text-left px-4 py-2.5 text-xs font-bold uppercase">Nombre</th>
                <th class="text-slate-700 text-left px-4 py-2.5 text-xs font-bold uppercase">Correo Electrónico</th>
                <th class="w-32 text-slate-700 text-left px-4 py-2.5 text-xs font-bold uppercase">Rol</th>
                <th class="w-48 text-slate-700 text-left px-4 py-2.5 text-xs font-bold uppercase">Especialidad</th>
                <th class="w-32 text-slate-700 text-left px-4 py-2.5 text-xs font-bold uppercase">F. Registro</th>
                <th class="w-24 text-center px-4 py-2.5 text-xs font-bold uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let u of paginatedUsers()" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">{{ u.nombre }}</td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">{{ u.correo }}</td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">
                  <span [class]="getRoleBadgeClass(u.rol)">
                    {{ getRoleLabel(u.rol) }}
                  </span>
                </td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">
                  <span *ngIf="u.especialidad" class="text-xs text-slate-600 font-semibold">
                    {{ u.especialidad }}
                  </span>
                  <span *ngIf="!u.especialidad" class="text-slate-400 italic text-[11px]">—</span>
                </td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">{{ u.fechaRegistro }}</td>
                <td class="text-center px-4 py-2.5">
                  <div class="flex items-center justify-center gap-1.5">
                    <!-- Edit User -->
                    <button 
                      (click)="editUser(u)"
                      title="Editar usuario"
                      class="p-1 text-slate-600 hover:text-sky-600 hover:bg-slate-100 rounded transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <!-- Delete User -->
                    <button 
                      (click)="deleteUser(u)"
                      title="Eliminar usuario"
                      class="p-1 text-slate-600 hover:text-red-600 hover:bg-slate-100 rounded transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="filteredUsers().length === 0">
                <td colspan="6" class="text-center py-6 text-slate-500 italic text-xs">
                  No se encontraron usuarios que coincidan con la búsqueda.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div class="flex justify-between items-center bg-slate-50 border-t border-slate-200 px-6 py-3.5 text-xs select-none no-print">
          <div class="text-slate-500 font-medium">
            Mostrando <strong class="text-slate-700 font-bold">{{ getStartIndex() }}-{{ getEndIndex() }}</strong> de <strong class="text-slate-700 font-bold">{{ filteredUsers().length }}</strong> usuarios
          </div>
          <div class="flex gap-2">
            <button 
              type="button"
              (click)="prevPage()"
              [disabled]="currentPage() === 1"
              class="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Anterior
            </button>
            <span class="px-3 py-1.5 font-bold text-slate-800 flex items-center">
              Página {{ currentPage() }} de {{ totalPages() }}
            </span>
            <button 
              type="button"
              (click)="nextPage()"
              [disabled]="currentPage() === totalPages()"
              class="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      <!-- FORM VIEW -->
      <div *ngIf="currentView() === 'form'" class="max-w-2xl mx-auto bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-6">
        <div class="border-b border-slate-100 pb-2">
          <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">
            {{ isEditMode() ? 'Datos del Usuario a Editar' : 'Datos del Nuevo Usuario' }}
          </h2>
        </div>

        <form [formGroup]="userForm" (submit)="onSubmit()" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nombre Completo *
              </label>
              <input 
                type="text" 
                formControlName="nombre"
                placeholder="Nombre y Apellido"
                class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium"
              />
            </div>

            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Correo Electrónico *
              </label>
              <input 
                type="email" 
                formControlName="correo"
                placeholder="usuario@gmail.com"
                class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium"
              />
            </div>

            <div class="col-span-1 md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Rol del Sistema *
              </label>
              <select 
                formControlName="rol"
                class="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium"
              >
                <option value="admin">Administrador</option>
                <option value="superadmin">Superadmin</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>

            <!-- Dynamic Specialty Input with Datalist - visible/mandatory ONLY if role is doctor -->
            <div *ngIf="showSpecialtySelect()" class="col-span-1 md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Especialidad Médica *
              </label>
              <input 
                type="text" 
                formControlName="especialidad"
                list="specialty-options-list"
                placeholder="Escriba o seleccione especialidad..."
                class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium"
              />
              <datalist id="specialty-options-list">
                <option *ngFor="let s of allSpecialtySuggestions" [value]="s"></option>
              </datalist>
            </div>

            <!-- Password Header & Modifier Button (Only in edit mode) -->
            <div *ngIf="isEditMode()" class="md:col-span-2 flex justify-between items-center border-t border-slate-200 pt-4 mt-2">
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

            <!-- Banners/Feedbacks in Password Section (Only in edit mode) -->
            <div *ngIf="isEditMode() && isPasswordSaved()" class="md:col-span-2 text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 p-2 rounded font-bold">
              ¡Nueva contraseña ingresada y lista! Recuerde hacer clic en el botón "Guardar Cambios" abajo para aplicarla.
            </div>
            
            <div *ngIf="isEditMode() && passwordValidationErrorMessage()" class="md:col-span-2 text-[10px] text-rose-700 bg-rose-50 border border-rose-300 p-2 rounded font-bold">
              {{ passwordValidationErrorMessage() }}
            </div>

            <!-- Contraseñas en una sola fila -->
            <div class="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Contraseña -->
              <div>
                <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {{ isEditMode() ? 'Nueva Contraseña' : 'Contraseña (por defecto: 123)' }}
                </label>
                <div class="relative">
                  <input 
                    [type]="(isEditMode() ? (isPasswordUnlocked() && showPass()) : showPass()) ? 'text' : 'password'" 
                    formControlName="contrasena"
                    placeholder="••••••••"
                    class="w-full pl-3 pr-10 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                  />
                  <button 
                    type="button"
                    *ngIf="!isEditMode() || isPasswordUnlocked()"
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
                <div *ngIf="userForm.get('contrasena')?.touched && userForm.get('contrasena')?.invalid && (!isEditMode() || isPasswordUnlocked())" class="text-rose-600 text-[10px] font-semibold mt-1">
                  La contraseña debe tener al menos 6 caracteres.
                </div>
              </div>

              <!-- Confirmar Contraseña -->
              <div>
                <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Confirmar Contraseña
                </label>
                <div class="relative">
                  <input 
                    [type]="(isEditMode() ? (isPasswordUnlocked() && showConfirmPass()) : showConfirmPass()) ? 'text' : 'password'" 
                    formControlName="confirmarContrasena"
                    placeholder="••••••••"
                    class="w-full pl-3 pr-10 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 text-slate-800 font-medium disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                  />
                  <button 
                    type="button"
                    *ngIf="!isEditMode() || isPasswordUnlocked()"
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
                <div *ngIf="userForm.get('confirmarContrasena')?.touched && userForm.get('confirmarContrasena')?.errors?.['mismatch'] && (!isEditMode() || isPasswordUnlocked())" class="text-rose-600 text-[10px] font-semibold mt-1">
                  Las contraseñas no coinciden.
                </div>
              </div>
            </div>

            <!-- Inline controls for password modification in Edit Mode -->
            <div *ngIf="isEditMode() && isPasswordUnlocked()" class="md:col-span-2 flex justify-end gap-2 pt-1">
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

          <div class="flex gap-3 pt-4 border-t border-slate-100 justify-end">
            <button 
              type="button" 
              (click)="cancelEdit()"
              class="py-1.5 px-4 bg-white hover:bg-slate-100 border border-slate-300 rounded-md text-xs font-bold text-slate-700 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              [disabled]="userForm.invalid || (isEditMode() && isPasswordUnlocked())"
              class="py-1.5 px-5 bg-[#0c406b] hover:bg-[#082849] disabled:bg-slate-300 disabled:text-slate-400 disabled:cursor-not-allowed rounded-md text-xs font-bold text-white transition-colors cursor-pointer border-0 uppercase"
            >
              {{ isEditMode() ? 'Guardar Cambios' : 'Registrar Usuario' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Dialog/Modal for confirmation -->
      <div *ngIf="showConfirmModal()" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2.5">
            <svg class="h-5 w-5 text-[#0c406b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">
              {{ isEditMode() ? 'Guardar Cambios' : 'Registrar Usuario' }}
            </h3>
          </div>
          
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea {{ isEditMode() ? 'guardar los cambios realizados en este' : 'registrar al nuevo' }} usuario?
          </p>

          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="confirmRegister(false)" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmRegister(true)" 
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer border-0"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div *ngIf="showDeleteConfirmModal()" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2.5">
            <svg class="h-5 w-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">
              Confirmar Eliminación
            </h3>
          </div>
          
          <p class="text-xs text-slate-600 leading-normal">
            <span *ngIf="userToDelete()?.rol === 'doctor'">
              ¿Está seguro de que desea eliminar al médico <strong>{{ userToDelete()?.nombre }}</strong>? Sus expedientes médicos asociados conservarán su nombre registrado como médico tratante.
            </span>
            <span *ngIf="userToDelete()?.rol !== 'doctor'">
              ¿Está seguro de que desea eliminar al usuario <strong>{{ userToDelete()?.nombre }}</strong> del sistema?
            </span>
          </p>

          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelDelete()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmDelete()" 
              class="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold cursor-pointer border-0"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- Password Unlock Confirmation Modal (User Management) -->
      <div *ngIf="showPasswordConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-[#0c406b] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Modificar Contraseña</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea modificar la contraseña actual de este usuario? Al presionar Aceptar se habilitará la edición de los campos.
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
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer border-0"
            >
              Aceptar
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class UserManagementComponent implements OnInit {
  private readonly authService = inject(AuthService);
  protected readonly patientService = inject(PacienteService);
  private readonly fb = inject(FormBuilder);
  private readonly uiService = inject(UiService);

  userForm!: FormGroup;
  users = this.authService.users;
  readonly totalUsersCount = computed(() => this.users().length);
  showPass = signal(false);
  showConfirmPass = signal(false);

  showDeleteConfirmModal = signal(false);
  userToDelete = signal<SystemUser | null>(null);

  // Password modify workflow signals for user-management (same as user-profile)
  isPasswordUnlocked = signal(false);
  showPasswordConfirmModal = signal(false);
  passwordValidationErrorMessage = signal<string | null>(null);
  isPasswordSaved = signal(false);

  currentView = signal<'list' | 'form'>('list');
  isEditMode = signal(false);
  editingUserId = signal<string | null>(null);

  // Search & Pagination signals
  searchFilter = signal('');
  currentPage = signal(1);
  pageSize = 10;

  readonly filteredUsers = computed(() => {
    const rawQuery = this.searchFilter();
    const query = this.normalizeString(rawQuery).trim();
    const allUsers = this.users();

    return allUsers.filter(u => {
      const nameNormalized = this.normalizeString(u.nombre);
      const emailNormalized = this.normalizeString(u.correo);
      const specialtyNormalized = this.normalizeString(u.especialidad || '');
      const roleNormalized = this.normalizeString(this.getRoleLabel(u.rol));

      return !query || 
             nameNormalized.includes(query) || 
             emailNormalized.includes(query) || 
             specialtyNormalized.includes(query) || 
             roleNormalized.includes(query);
    });
  });

  readonly paginatedUsers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredUsers().slice(start, end);
  });

  readonly totalPages = computed(() => {
    return Math.ceil(this.filteredUsers().length / this.pageSize) || 1;
  });

  readonly specialties = this.patientService.specialties;
  showSpecialtySelect = signal(false);

  commonSpecialties = [
    'Traumatología',
    'Neurocirugía',
    'Cardiología',
    'Cirugía General',
    'Pediatría',
    'Ginecología y Obstetricia',
    'Medicina Interna',
    'Neurología',
    'Oftalmología',
    'Otorrinolaringología',
    'Urología',
    'Dermatología',
    'Psiquiatría',
    'Oncología',
    'Gastroenterología',
    'Anestesiología'
  ];

  get allSpecialtySuggestions(): string[] {
    const dbSpecs = this.patientService.specialties || [];
    const combined = [...dbSpecs, ...this.commonSpecialties];
    return Array.from(new Set(combined.filter(Boolean)));
  }

  // Modal Control
  showConfirmModal = signal(false);
  private tempUserFormValue: any = null;

  ngOnInit(): void {
    this.loadUsers();
    this.initForm();
  }

  private initForm(): void {
    this.userForm = this.fb.group({
      nombre: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      rol: ['admin', Validators.required],
      especialidad: [''],
      contrasena: ['', [Validators.minLength(6)]],
      confirmarContrasena: ['']
    }, { validators: this.passwordMatchValidator });

    this.userForm.get('rol')?.valueChanges.subscribe(role => {
      const specControl = this.userForm.get('especialidad');
      if (role === 'doctor') {
        this.showSpecialtySelect.set(true);
        specControl?.setValidators([Validators.required]);
      } else {
        this.showSpecialtySelect.set(false);
        specControl?.clearValidators();
        specControl?.setValue('');
      }
      specControl?.updateValueAndValidity();
    });
  }

  private passwordMatchValidator(g: FormGroup) {
    const pass = g.get('contrasena')?.value || '';
    const confirmPass = g.get('confirmarContrasena')?.value || '';
    const confirmControl = g.get('confirmarContrasena');
    
    if (pass === '••••••••' || confirmPass === '••••••••') {
      return null;
    }
    
    if (!pass && !confirmPass) {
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

  loadUsers(): void {
    this.uiService.showLoading();
    this.authService.getSystemUsers().subscribe({
      next: () => {
        this.uiService.hideLoading();
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al cargar usuarios:', err);
      }
    });
  }

  getRoleLabel(rol: string): string {
    if (rol === 'superadmin') return 'Superadmin';
    if (rol === 'admin') return 'Administrador';
    return 'Doctor';
  }

  getRoleBadgeClass(rol: string): string {
    if (rol === 'superadmin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-100';
    if (rol === 'admin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100';
    return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-100';
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;
    if (this.isEditMode() && this.isPasswordUnlocked()) {
      this.uiService.showToast('Por favor, grabe ("Grabar") o cancele el cambio de contraseña antes de guardar el usuario.', 'error');
      return;
    }
    this.tempUserFormValue = this.userForm.getRawValue();
    this.showConfirmModal.set(true); // Open confirmation modal
  }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingUserId.set(null);
    this.userForm.reset({
      rol: 'admin',
      especialidad: '',
      contrasena: '',
      confirmarContrasena: ''
    });
    this.userForm.get('contrasena')?.enable();
    this.userForm.get('confirmarContrasena')?.enable();
    this.showPass.set(false);
    this.showConfirmPass.set(false);
    this.isPasswordUnlocked.set(true);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
    this.currentView.set('form');
  }

  editUser(u: SystemUser): void {
    this.isEditMode.set(true);
    this.editingUserId.set(u.id);
    this.userForm.patchValue({
      nombre: u.nombre,
      correo: u.correo,
      rol: u.rol,
      especialidad: u.especialidad || ''
    });
    this.userForm.get('contrasena')?.setValue('••••••••');
    this.userForm.get('contrasena')?.disable();
    this.userForm.get('confirmarContrasena')?.setValue('••••••••');
    this.userForm.get('confirmarContrasena')?.disable();
    
    this.showPass.set(false);
    this.showConfirmPass.set(false);
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
    this.currentView.set('form');
  }

  cancelEdit(): void {
    this.isEditMode.set(false);
    this.editingUserId.set(null);
    this.userForm.reset({
      rol: 'admin',
      especialidad: '',
      contrasena: '',
      confirmarContrasena: ''
    });
    this.userForm.get('contrasena')?.enable();
    this.userForm.get('confirmarContrasena')?.enable();
    this.showPass.set(false);
    this.showConfirmPass.set(false);
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
    this.currentPage.set(1);
    this.currentView.set('list');
  }

  onSearchChange(val: string): void {
    this.searchFilter.set(val);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchFilter.set('');
    this.currentPage.set(1);
  }

  normalizeString(str: string): string {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  getStartIndex(): number {
    if (this.filteredUsers().length === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize + 1;
  }

  getEndIndex(): number {
    const end = this.currentPage() * this.pageSize;
    const total = this.filteredUsers().length;
    return end > total ? total : end;
  }

  deleteUser(u: SystemUser): void {
    this.userToDelete.set(u);
    this.showDeleteConfirmModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteConfirmModal.set(false);
    this.userToDelete.set(null);
  }

  confirmDelete(): void {
    const u = this.userToDelete();
    if (!u) return;
    
    this.showDeleteConfirmModal.set(false);
    this.uiService.showLoading();
    this.authService.deleteSystemUser(u.id).subscribe({
      next: () => {
        this.uiService.hideLoading();
        this.uiService.showToast('Usuario eliminado exitosamente.', 'success');
        this.loadUsers();
        
        // Refresh doctors list in patientService
        this.patientService.loadSystemUsers();
        this.cancelDelete();
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al eliminar usuario:', err);
        this.uiService.showToast(err.error?.message || 'Ocurrió un error al intentar eliminar al usuario.', 'error');
        this.cancelDelete();
      }
    });
  }

  openPasswordConfirmModal(): void {
    this.showPasswordConfirmModal.set(true);
  }

  confirmUnlockPassword(): void {
    this.showPasswordConfirmModal.set(false);
    this.userForm.get('contrasena')?.setValue('');
    this.userForm.get('confirmarContrasena')?.setValue('');
    this.userForm.get('contrasena')?.enable();
    this.userForm.get('confirmarContrasena')?.enable();
    this.isPasswordUnlocked.set(true);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
  }

  cancelUnlockPassword(): void {
    this.showPasswordConfirmModal.set(false);
  }

  saveNewPassword(): void {
    this.passwordValidationErrorMessage.set(null);
    const pass = this.userForm.get('contrasena')?.value || '';
    const confirmPass = this.userForm.get('confirmarContrasena')?.value || '';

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

    this.userForm.get('contrasena')?.disable();
    this.userForm.get('confirmarContrasena')?.disable();
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(true);
  }

  cancelNewPassword(): void {
    this.userForm.get('contrasena')?.setValue('••••••••');
    this.userForm.get('confirmarContrasena')?.setValue('••••••••');
    this.userForm.get('contrasena')?.disable();
    this.userForm.get('confirmarContrasena')?.disable();
    this.isPasswordUnlocked.set(false);
    this.isPasswordSaved.set(false);
    this.passwordValidationErrorMessage.set(null);
  }

  confirmRegister(choice: boolean): void {
    if (choice && this.tempUserFormValue) {
      const formVal = this.tempUserFormValue;
      const userData = {
        nombre: formVal.nombre,
        correo: formVal.correo,
        rol: formVal.rol,
        especialidad: formVal.rol === 'doctor' ? formVal.especialidad : undefined,
        contrasena: (formVal.contrasena && formVal.contrasena !== '••••••••') ? formVal.contrasena : undefined
      };

      this.uiService.showLoading();
      const request = this.isEditMode() && this.editingUserId()
        ? this.authService.updateSystemUser(this.editingUserId()!, userData)
        : this.authService.createSystemUser(userData);

      request.subscribe({
        next: () => {
          this.uiService.hideLoading();
          const toastMsg = this.isEditMode()
            ? 'Usuario actualizado exitosamente.'
            : 'Usuario registrado exitosamente en el sistema.';
          this.uiService.showToast(toastMsg, 'success');
          this.loadUsers();
          this.cancelEdit();

          // Refresh doctors list in patientService
          this.patientService.loadSystemUsers();
        },
        error: (err) => {
          this.uiService.hideLoading();
          console.error('Error al registrar usuario:', err);
          this.uiService.showToast(err.error?.message || 'Error al intentar guardar al usuario.', 'error');
        }
      });
    }

    this.showConfirmModal.set(false);
    this.tempUserFormValue = null;
  }
}

