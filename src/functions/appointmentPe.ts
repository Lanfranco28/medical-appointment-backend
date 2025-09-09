import { SQSEvent } from 'aws-lambda';
import { MySQLScheduleRepository } from '../infrastructure/repositories/mysql-schedule.repository';
import { EventBridgePublisher } from '../infrastructure/services/aws-services';
import { CountryISO } from '../domain/entities/appointment.entity';

const scheduleRepository = new MySQLScheduleRepository();
const eventPublisher = new EventBridgePublisher();

export const handler = async (event: SQSEvent): Promise<void> => {
  console.log('AppointmentPe handler - Event received:', JSON.stringify(event, null, 2));

  for (const record of event.Records) {
    try {
      const message = JSON.parse(record.body);
      const appointmentData = JSON.parse(message.Message);
      
      console.log('Processing appointment for PE:', appointmentData);

      // Simular lógica de negocio específica para Perú
      const processedAppointment = {
        appointmentId: appointmentData.appointmentId,
        insuredId: appointmentData.insuredId,
        scheduleId: appointmentData.scheduleId,
        centerId: 1, // Valor simulado
        specialtyId: 1, // Valor simulado
        medicId: 1, // Valor simulado
        appointmentDate: new Date(),
        processedAt: new Date().toISOString(),
        country: 'PE'
      };

      // Guardar en MySQL PE
      await scheduleRepository.saveAppointment(processedAppointment, CountryISO.PE);
      
      // Publicar evento de completado a EventBridge
      await eventPublisher.publishAppointmentProcessed({
        appointmentId: appointmentData.appointmentId,
        insuredId: appointmentData.insuredId,
        scheduleId: appointmentData.scheduleId,
        countryISO: CountryISO.PE,
        success: true,
        timestamp: new Date().toISOString()
      });

      console.log(`Appointment ${appointmentData.appointmentId} processed successfully for PE`);
    } catch (error) {
      console.error('Error processing appointment for PE:', error);
      
      // En caso de error, también publicar el evento pero con success: false
      try {
        const message = JSON.parse(record.body);
        const appointmentData = JSON.parse(message.Message);
        
        await eventPublisher.publishAppointmentProcessed({
          appointmentId: appointmentData.appointmentId,
          insuredId: appointmentData.insuredId,
          scheduleId: appointmentData.scheduleId,
          countryISO: CountryISO.PE,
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
