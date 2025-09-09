import { AppointmentValidator, ValidationError } from '../../src/shared/validators/appointment.validator';

describe('AppointmentValidator', () => {
  describe('validateCreateRequest', () => {
    it('should pass validation for valid request', () => {
      const request = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'PE'
      };

      expect(() => AppointmentValidator.validateCreateRequest(request)).not.toThrow();
    });

    it('should throw error for missing insuredId', () => {
      const request = {
        insuredId: '',
        scheduleId: 100,
        countryISO: 'PE'
      };

      expect(() => AppointmentValidator.validateCreateRequest(request))
        .toThrow(new ValidationError('InsuredId is required'));
    });

    it('should throw error for invalid insuredId format', () => {
      const request = {
        insuredId: '123',
        scheduleId: 100,
        countryISO: 'PE'
      };

      expect(() => AppointmentValidator.validateCreateRequest(request))
        .toThrow(new ValidationError('InsuredId must be exactly 5 digits'));
    });

    it('should throw error for invalid scheduleId', () => {
      const request = {
        insuredId: '12345',
        scheduleId: -1,
        countryISO: 'PE'
      };

      expect(() => AppointmentValidator.validateCreateRequest(request))
        .toThrow(new ValidationError('ScheduleId must be a positive integer'));
    });

    it('should throw error for invalid countryISO', () => {
      const request = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'US'
      };

      expect(() => AppointmentValidator.validateCreateRequest(request))
        .toThrow(new ValidationError('CountryISO must be either PE or CL'));
    });

    it('should accept both PE and CL for countryISO', () => {
      const requestPE = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'PE'
      };

      const requestCL = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'CL'
      };

      expect(() => AppointmentValidator.validateCreateRequest(requestPE)).not.toThrow();
      expect(() => AppointmentValidator.validateCreateRequest(requestCL)).not.toThrow();
    });
  });

  describe('validateInsuredId', () => {
    it('should pass validation for valid insuredId', () => {
      expect(() => AppointmentValidator.validateInsuredId('12345')).not.toThrow();
      expect(() => AppointmentValidator.validateInsuredId('00123')).not.toThrow();
    });

    it('should throw error for invalid insuredId', () => {
      expect(() => AppointmentValidator.validateInsuredId('123'))
        .toThrow(new ValidationError('InsuredId must be exactly 5 digits'));
      
      expect(() => AppointmentValidator.validateInsuredId(''))
        .toThrow(new ValidationError('InsuredId is required'));
      
      expect(() => AppointmentValidator.validateInsuredId('12a45'))
        .toThrow(new ValidationError('InsuredId must be exactly 5 digits'));
    });
  });
});
