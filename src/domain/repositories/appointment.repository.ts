import { Appointment, AppointmentStatus, CountryISO } from '../entities/appointment.entity';

// Repository interfaces (Ports)
export interface AppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(id: string): Promise<Appointment | null>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
  updateStatus(id: string, status: AppointmentStatus): Promise<void>;
}

export interface ScheduleRepository {
  findById(scheduleId: number, countryISO: CountryISO): Promise<any>;
  saveAppointment(appointmentData: any, countryISO: CountryISO): Promise<void>;
}

// Event publisher interfaces
export interface EventPublisher {
  publishAppointmentCreated(event: any): Promise<void>;
  publishAppointmentProcessed(event: any): Promise<void>;
}

// Notification interfaces
export interface NotificationService {
  sendSNSMessage(message: any, countryISO: CountryISO): Promise<void>;
}
