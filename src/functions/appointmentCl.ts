import { SQSEvent } from 'aws-lambda';
import { MySQLScheduleRepository } from '../infrastructure/repositories/mysql-schedule.repository';
import { EventBridgePublisher } from '../infrastructure/services/aws-services';
import { CountryISO } from '../domain/entities/appointment.entity';

const scheduleRepository = new MySQLScheduleRepository();
const eventPublisher = new EventBridgePublisher();

export const handler = async (event: SQSEvent): Promise<void> => {
  console.log('AppointmentCl handler - Event received:', JSON.stringify(event, null, 2));

  for (const record of event.Records) {
    try {
      const message = JSON.parse(record.body);
      const appointmentData = JSON.parse(message.Message);
      
      console.log('Processing appointment for CL:', appointmentData);

      // Simular lógica de negocio específica para Chile
      const processedAppointment = {
        appointmentId: appointmentData.appointmentId,
        insuredId: appointmentData.insuredId,
        scheduleId: appointmentData.scheduleId,
        centerId: 2, // Valor simulado diferente para Chile
        specialtyId: 2, // Valor simulado diferente para Chile
        medicId: 2, // Valor simulado diferente para Chile
        appointmentDate: new Date(),
        processedAt: new Date().toISOString(),
        country: 'CL'
      };

      // Guardar en MySQL CL
      await scheduleRepository.saveAppointment(processedAppointment, CountryISO.CL);
      
      // Publicar evento de completado a EventBridge
      await eventPublisher.publishAppointmentProcessed({
        appointmentId: appointmentData.appointmentId,
        insuredId: appointmentData.insuredId,
        scheduleId: appointmentData.scheduleId,
        countryISO: CountryISO.CL,
        success: true,
        timestamp: new Date().toISOString()
      });

      console.log(`Appointment ${appointmentData.appointmentId} processed successfully for CL`);
    } catch (error) {
      console.error('Error processing appointment for CL:', error);
      
      // En caso de error, también publicar el evento pero con success: false
      try {
        const message = JSON.parse(record.body);
        const appointmentData = JSON.parse(message.Message);
        
        await eventPublisher.publishAppointmentProcessed({
          appointmentId: appointmentData.appointmentId,
          insuredId: appointmentData.insuredId,
          scheduleId: appointmentData.scheduleId,
          countryISO: CountryISO.CL,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString()
        });
      } catch (publishError) {
        console.error('Error publishing failure event:', publishError);
      }
    }
  }
};
