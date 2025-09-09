import { v4 as uuidv4 } from 'uuid';
import { 
  Appointment, 
  AppointmentStatus, 
  CountryISO, 
  CreateAppointmentRequest,
  CreateAppointmentResponse,
  GetAppointmentsResponse
} from '../domain/entities/appointment.entity';
import { 
  AppointmentRepository, 
  NotificationService 
} from '../domain/repositories/appointment.repository';

export class CreateAppointmentUseCase {
  constructor(
    private appointmentRepository: AppointmentRepository,
    private notificationService: NotificationService
  ) {}

  async execute(request: CreateAppointmentRequest): Promise<CreateAppointmentResponse> {
    // Validar formato de insuredId (5 dígitos)
    if (!/^\d{5}$/.test(request.insuredId)) {
      throw new Error('InsuredId debe tener exactamente 5 dígitos');
    }

    // Validar countryISO
    if (!['PE', 'CL'].includes(request.countryISO)) {
      throw new Error('CountryISO debe ser PE o CL');
    }

    // Crear entidad de dominio
    const appointment: Appointment = {
      id: uuidv4(),
      insuredId: request.insuredId,
      scheduleId: request.scheduleId,
      countryISO: request.countryISO as CountryISO,
      status: AppointmentStatus.PENDING,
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

export class GetAppointmentsByInsuredUseCase {
  constructor(
    private appointmentRepository: AppointmentRepository
  ) {}

  async execute(insuredId: string): Promise<GetAppointmentsResponse> {
    const appointments = await this.appointmentRepository.findByInsuredId(insuredId);
    
    return {
      appointments,
      total: appointments.length
    };
  }
}

export class CompleteAppointmentUseCase {
  constructor(
    private appointmentRepository: AppointmentRepository
  ) {}

  async execute(appointmentId: string): Promise<void> {
    await this.appointmentRepository.updateStatus(appointmentId, AppointmentStatus.COMPLETED);
  }
}
