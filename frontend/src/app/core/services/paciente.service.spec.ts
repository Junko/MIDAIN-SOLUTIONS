import { TestBed } from '@angular/core/testing';
import { PacienteService } from './paciente.service';
import { ApiService } from './api.service';
import { UiService } from './ui.service';
import { of } from 'rxjs';

describe('PacienteService (Frontend Unit Tests)', () => {
  let service: PacienteService;
  let apiMock: any;
  let uiMock: any;

  beforeEach(() => {
    apiMock = {
      get: vi.fn().mockReturnValue(of([])),
      post: vi.fn().mockReturnValue(of({})),
      put: vi.fn().mockReturnValue(of({})),
      delete: vi.fn().mockReturnValue(of({}))
    };

    uiMock = {
      showLoading: vi.fn(),
      hideLoading: vi.fn(),
      showToast: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        PacienteService,
        { provide: ApiService, useValue: apiMock },
        { provide: UiService, useValue: uiMock }
      ]
    });

    service = TestBed.inject(PacienteService);
  });

  it('should be defined and initialized', () => {
    expect(service).toBeDefined();
  });

  it('should calculate age correctly from birthdate string', () => {
    const age = service.calculateAge('2000-01-01');
    const expectedAge = new Date().getFullYear() - 2000;
    expect(age).toBeGreaterThanOrEqual(expectedAge - 1);
    expect(age).toBeLessThanOrEqual(expectedAge);
  });

  it('should validate unique DNI correctly', () => {
    service.pacientes.set([
      { dni: '12345678', nombre: 'Test', apellido: 'User', fechaNacimiento: '2000-01-01', edad: 20, sexo: 'Masculino', telefono: '', correo: '', direccion: '', expediente: {} as any }
    ]);
    expect(service.isDniUnique('12345678')).toBe(false);
    expect(service.isDniUnique('87654321')).toBe(true);
    expect(service.isDniUnique('12345678', '12345678')).toBe(true); // Editing same patient
  });
});
