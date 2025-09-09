// Entidades del dominio
export interface Appointment {
  id: string;
  insuredId: string;
  scheduleId: number;
  countryISO: CountryISO;
  status: AppointmentStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Schedule {
  scheduleId: number;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: Date;
}

// Value Objects
export enum CountryISO {
  PE = 'PE',
  CL = 'CL'
}

export enum AppointmentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

// Request/Response DTOs
export interface CreateAppointmentRequest {
  insuredId: string;
  scheduleId: number;
  countryISO: string;
}

export interface CreateAppointmentResponse {
  id: string;
  message: string;
  status: AppointmentStatus;
}

export interface GetAppointmentsResponse {
  appointments: Appointment[];
  total: number;
}

// Event interfaces
export interface AppointmentCreatedEvent {
  appointmentId: string;
  insuredId: string;
  scheduleId: number;
  countryISO: CountryISO;
  timestamp: string;
}

export interface AppointmentProcessedEvent {
  appointmentId: string;
  insuredId: string;
  scheduleId: number;
  countryISO: CountryISO;
  success: boolean;
  timestamp: string;
}
