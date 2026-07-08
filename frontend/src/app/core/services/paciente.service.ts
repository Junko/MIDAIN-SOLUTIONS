import { Injectable, signal, computed, inject } from '@angular/core';
import { Paciente, MedicalRecord, SystemUser } from '../models/paciente.model';
import { ApiService } from './api.service';
import { UiService } from './ui.service';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {
  private readonly api = inject(ApiService);
  private readonly uiService = inject(UiService);

  // State using Signal
  readonly pacientes = signal<Paciente[]>([]);

  // State for all system users (including doctors) loaded from database
  readonly systemUsers = signal<SystemUser[]>([]);

  // Computed specialties based on registered doctors from DB
  readonly specialtiesSignal = computed(() => {
    const dbSpecialties = this.systemUsers()
      .filter(u => u.rol === 'doctor' && u.especialidad)
      .map(u => u.especialidad!);
    
    const unique = new Set(dbSpecialties);
    return Array.from(unique);
  });

  get specialties(): string[] {
    return this.specialtiesSignal();
  }

  // Computed map of Doctor Name ↔ Specialty
  readonly doctorSpecialtyMapSignal = computed(() => {
    const map: Record<string, string> = {};
    
    // Load doctors registered in the database
    this.systemUsers()
      .filter(u => u.rol === 'doctor' && u.especialidad)
      .forEach(u => {
        map[u.nombre] = u.especialidad!;
      });
    return map;
  });

  get doctorSpecialtyMap(): Record<string, string> {
    return this.doctorSpecialtyMapSignal();
  }

  // Computed list of all doctors
  readonly doctorsSignal = computed(() => {
    return Object.keys(this.doctorSpecialtyMapSignal());
  });

  get doctors(): string[] {
    return this.doctorsSignal();
  }

  constructor() {
    this.loadPatients();
    this.loadSystemUsers();
  }

  // Load all system users to get doctors and specialties dynamically
  loadSystemUsers(): void {
    this.api.get<SystemUser[]>('auth/users').subscribe({
      next: (list) => {
        this.systemUsers.set(list || []);
      },
      error: (err) => {
        console.error('Error loading system users in PacienteService:', err);
      }
    });
  }

  // Load all patients from backend
  loadPatients(): void {
    this.uiService.showLoading();
    this.api.get<Paciente[]>('paciente/all').subscribe({
      next: (list) => {
        this.pacientes.set(list || []);
        this.uiService.hideLoading();
      },
      error: (err) => {
        console.error('Error loading patients from backend:', err);
        this.uiService.hideLoading();
      }
    });
  }

  // Get doctors for a specific specialty
  getDoctorsBySpecialty(specialty: string): string[] {
    if (!specialty) {
      return this.doctors;
    }
    return this.doctors.filter(doc => this.doctorSpecialtyMap[doc] === specialty);
  }

  // Get specialty for a specific doctor
  getSpecialtyByDoctor(doctor: string): string | null {
    if (!doctor) return null;
    return this.doctorSpecialtyMap[doctor] || null;
  }

  // Get single patient by DNI
  getPatientByDni(dni: string): Paciente | null {
    const p = this.pacientes().find(pat => pat.dni === dni);
    return p ? JSON.parse(JSON.stringify(p)) : null; // Return deep copy
  }

  // Check if DNI is unique (ignoring the patient's own current DNI if editing)
  isDniUnique(dni: string, currentDni?: string): boolean {
    if (currentDni && dni === currentDni) return true;
    return !this.pacientes().some(pat => pat.dni === dni);
  }

  // Calculate age from birthdate
  calculateAge(birthdateString: string): number {
    if (!birthdateString) return 0;
    const birthdate = new Date(birthdateString);
    const today = new Date();
    
    // Check if valid date
    if (isNaN(birthdate.getTime())) return 0;

    let age = today.getFullYear() - birthdate.getFullYear();
    const m = today.getMonth() - birthdate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthdate.getDate())) {
      age--;
    }
    return age >= 0 ? age : 0;
  }

  // Save (insert or update) patient and their medical record via HTTP API
  savePatient(patient: Paciente, isEdit: boolean): Observable<any> {
    patient.edad = this.calculateAge(patient.fechaNacimiento);
    if (isEdit) {
      return this.api.put<any>(`paciente/${patient.dni}`, patient).pipe(
        tap(() => this.loadPatients())
      );
    } else {
      return this.api.post<any>('paciente/register', patient).pipe(
        tap(() => this.loadPatients())
      );
    }
  }

  // Delete patient record via HTTP API
  deletePatient(dni: string): Observable<any> {
    return this.api.delete<any>(`paciente/${dni}`).pipe(
      tap(() => {
        this.pacientes.update(list => list.filter(p => p.dni !== dni));
      })
    );
  }
}
