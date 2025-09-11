import { SQSEvent } from 'aws-lambda';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';

const eventBridge = new EventBridgeClient({ region: process.env.AWS_REGION || 'us-east-1' });

export const handler = async (event: SQSEvent): Promise<void> => {
  console.log('AppointmentPe handler - Processing Peru appointments:', JSON.stringify(event, null, 2));

  for (const record of event.Records) {
    try {
      const message = JSON.parse(record.body);
      const appointmentData = JSON.parse(message.Message);
      
      console.log('🏥 Processing appointment for Peru:', appointmentData);

      // Simular procesamiento específico para Perú
      // Aquí podrías agregar lógica específica como validaciones, cálculos, etc.
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Peru appointment processed successfully: ${appointmentData.id}`);
      
      // Publicar evento de completado a EventBridge
      const eventParams = {
        Entries: [{
          Source: 'appointment.service',
          DetailType: 'Appointment Processed',
          Detail: JSON.stringify({
            appointmentId: appointmentData.id,
            insuredId: appointmentData.insuredId,
            countryISO: 'PE',
            status: 'completed',
            processedAt: new Date().toISOString()
          }),
          EventBusName: process.env.EVENTBRIDGE_BUS_NAME
        }]
      };

      await eventBridge.send(new PutEventsCommand(eventParams));
      console.log(`Event published for Peru appointment: ${appointmentData.id}`);
      
    } catch (error) {
      console.error('Error processing PE appointment:', error);
      throw error;
    }
  }
};
