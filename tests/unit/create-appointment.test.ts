import { CreateAppointmentUseCase } from '../../src/application/use-cases/appointment.use-cases';
import { AppointmentRepository, NotificationService } from '../../src/domain/repositories/appointment.repository';
import { Appointment, AppointmentStatus, CountryISO } from '../../src/domain/entities/appointment.entity';

// Mocks
const mockAppointmentRepository: jest.Mocked<AppointmentRepository> = {
  save: jest.fn(),
  findById: jest.fn(),
  findByInsuredId: jest.fn(),
  updateStatus: jest.fn()
};

const mockNotificationService: jest.Mocked<NotificationService> = {
  sendSNSMessage: jest.fn()
};

describe('CreateAppointmentUseCase', () => {
  let useCase: CreateAppointmentUseCase;

  beforeEach(() => {
    useCase = new CreateAppointmentUseCase(
      mockAppointmentRepository,
      mockNotificationService
    );
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should create appointment successfully', async () => {
      // Arrange
      const request = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'PE'
      };

      mockAppointmentRepository.save.mockResolvedValue();
      mockNotificationService.sendSNSMessage.mockResolvedValue();

      // Act
      const result = await useCase.execute(request);

      // Assert
      expect(result.message).toBe('El agendamiento está en proceso');
      expect(result.status).toBe(AppointmentStatus.PENDING);
      expect(result.id).toBeDefined();
      expect(mockAppointmentRepository.save).toHaveBeenCalledTimes(1);
      expect(mockNotificationService.sendSNSMessage).toHaveBeenCalledTimes(1);
    });

    it('should throw error for invalid insuredId', async () => {
      // Arrange
      const request = {
        insuredId: '123', // Invalid: not 5 digits
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow('InsuredId debe tener exactamente 5 dígitos');
      expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
      expect(mockNotificationService.sendSNSMessage).not.toHaveBeenCalled();
    });

    it('should throw error for invalid countryISO', async () => {
      // Arrange
      const request = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'US' // Invalid: not PE or CL
      };

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow('CountryISO debe ser PE o CL');
      expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
      expect(mockNotificationService.sendSNSMessage).not.toHaveBeenCalled();
    });

    it('should handle repository error', async () => {
      // Arrange
      const request = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'PE'
      };

      mockAppointmentRepository.save.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow('Database error');
      expect(mockNotificationService.sendSNSMessage).not.toHaveBeenCalled();
    });
  });
});
