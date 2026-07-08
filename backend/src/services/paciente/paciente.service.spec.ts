import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PacienteService } from './paciente.service';

// Mock AppDataSource and TypeORM entities
vi.mock('../../config/database', () => {
    return {
        AppDataSource: {
            getRepository: vi.fn().mockReturnValue({
                findOneBy: vi.fn(),
                findOne: vi.fn(),
                find: vi.fn(),
                count: vi.fn(),
                delete: vi.fn()
            })
        }
    };
});

describe('PacienteService (Backend Unit Tests)', () => {
    let service: PacienteService;

    beforeEach(() => {
        service = new PacienteService();
    });

    it('should be defined and initialized', () => {
        expect(service).toBeDefined();
    });

    it('should calculate age correctly from birthdate string', () => {
        const calculateAge = (service as any).calculateAge.bind(service);
        
        const birthYear = 2000;
        const currentYear = new Date().getFullYear();
        const expectedAge = currentYear - birthYear;

        // Test with January 1st to ensure it handles date check
        const age = calculateAge(`${birthYear}-01-01`);
        expect(age).toBeGreaterThanOrEqual(expectedAge - 1);
        expect(age).toBeLessThanOrEqual(expectedAge);
    });

    it('should return 0 for empty or invalid birthdate values', () => {
        const calculateAge = (service as any).calculateAge.bind(service);
        expect(calculateAge(null)).toBe(0);
        expect(calculateAge(undefined)).toBe(0);
        expect(calculateAge('')).toBe(0);
        expect(calculateAge('not-a-date')).toBe(0);
    });
});
