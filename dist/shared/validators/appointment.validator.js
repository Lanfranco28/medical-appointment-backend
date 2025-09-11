"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentValidator = exports.ValidationError = void 0;
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class AppointmentValidator {
    static validateCreateRequest(request) {
        if (!request) {
            throw new ValidationError('Request is required');
        }
        // Validar insuredId
        if (!request.insuredId) {
            throw new ValidationError('InsuredId is required');
        }
        if (!/^\d{5}$/.test(request.insuredId)) {
            throw new ValidationError('InsuredId must be exactly 5 digits');
        }
        // Validar scheduleId
        if (!request.scheduleId) {
            throw new ValidationError('ScheduleId is required');
        }
        if (!Number.isInteger(request.scheduleId) || request.scheduleId <= 0) {
            throw new ValidationError('ScheduleId must be a positive integer');
        }
        // Validar countryISO
        if (!request.countryISO) {
            throw new ValidationError('CountryISO is required');
        }
        if (!['PE', 'CL'].includes(request.countryISO.toUpperCase())) {
            throw new ValidationError('CountryISO must be either PE or CL');
        }
    }
    static validateInsuredId(insuredId) {
        if (!insuredId) {
            throw new ValidationError('InsuredId is required');
        }
        if (!/^\d{5}$/.test(insuredId)) {
            throw new ValidationError('InsuredId must be exactly 5 digits');
        }
    }
}
exports.AppointmentValidator = AppointmentValidator;
