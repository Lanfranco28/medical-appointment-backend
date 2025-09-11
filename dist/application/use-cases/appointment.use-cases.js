"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompleteAppointmentUseCase = exports.GetAppointmentsByInsuredUseCase = exports.CreateAppointmentUseCase = void 0;
const appointment_entity_1 = require("../../domain/entities/appointment.entity");
const uuid_1 = require("uuid");
class CreateAppointmentUseCase {
    constructor(appointmentRepository, notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.notificationService = notificationService;
    }
    async execute(request) {
        // Validar formato de insuredId (5 dígitos)
        if (!/^\d{5}$/.test(request.insuredId)) {
            throw new Error('InsuredId debe tener exactamente 5 dígitos');
        }
        // Validar countryISO
        if (!['PE', 'CL'].includes(request.countryISO)) {
            throw new Error('CountryISO debe ser PE o CL');
        }
        // Crear entidad de dominio
        const appointment = {
            id: (0, uuid_1.v4)(),
            insuredId: request.insuredId,
            scheduleId: request.scheduleId,
            countryISO: request.countryISO,
            status: appointment_entity_1.AppointmentStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        // Guardar en DynamoDB
        await this.appointmentRepository.save(appointment);
        // Enviar mensaje a SNS
        await this.notificationService.sendSNSMessage({
            appointmentId: appointment.id,
            insuredId: appointment.insuredId,
            scheduleId: appointment.scheduleId,
            countryISO: appointment.countryISO,
            timestamp: appointment.createdAt.toISOString()
        }, appointment.countryISO);
        return {
            id: appointment.id,
            message: 'El agendamiento está en proceso',
            status: appointment.status
        };
    }
}
exports.CreateAppointmentUseCase = CreateAppointmentUseCase;
class GetAppointmentsByInsuredUseCase {
    constructor(appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }
    async execute(insuredId) {
        const appointments = await this.appointmentRepository.findByInsuredId(insuredId);
        return {
            appointments,
            total: appointments.length
        };
    }
}
exports.GetAppointmentsByInsuredUseCase = GetAppointmentsByInsuredUseCase;
class CompleteAppointmentUseCase {
    constructor(appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }
    async execute(appointmentId) {
        await this.appointmentRepository.updateStatus(appointmentId, appointment_entity_1.AppointmentStatus.COMPLETED);
    }
}
exports.CompleteAppointmentUseCase = CompleteAppointmentUseCase;
