import { APIGatewayProxyEvent, APIGatewayProxyResult, SQSEvent } from 'aws-lambda';
import { AppointmentController } from '../presentation/controllers/appointment.controller';
import { CompleteAppointmentUseCase } from '../application/use-cases/appointment.use-cases';
import { DynamoDBAppointmentRepository } from '../infrastructure/repositories/dynamodb-appointment.repository';

const appointmentController = new AppointmentController();
const appointmentRepository = new DynamoDBAppointmentRepository();
const completeAppointmentUseCase = new CompleteAppointmentUseCase(appointmentRepository);

export const handler = async (event: APIGatewayProxyEvent | SQSEvent): Promise<APIGatewayProxyResult | void> => {
  console.log('Event received:', JSON.stringify(event, null, 2));

  // Manejar eventos de API Gateway
  if ('httpMethod' in event) {
    const apiEvent = event as APIGatewayProxyEvent;
    
    if (apiEvent.httpMethod === 'POST' && apiEvent.path === '/appointment') {
      return await appointmentController.createAppointment(apiEvent);
    }
    
    if (apiEvent.httpMethod === 'GET' && apiEvent.path.startsWith('/appointment/')) {
      return await appointmentController.getAppointmentsByInsured(apiEvent);
    }

    return {
      statusCode: 404,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: 'Not Found' })
    };
  }

  // Manejar eventos de SQS (completion queue)
  if ('Records' in event) {
    const sqsEvent = event as SQSEvent;
    
    for (const record of sqsEvent.Records) {
      try {
        const message = JSON.parse(record.body);
        console.log('Processing completion message:', message);
        
        // Si el mensaje viene de EventBridge, estará envuelto en detail
        const appointmentData = message.detail || message;
        
        if (appointmentData.appointmentId) {
          await completeAppointmentUseCase.execute(appointmentData.appointmentId);
          console.log(`Appointment ${appointmentData.appointmentId} marked as completed`);
        }
      } catch (error) {
        console.error('Error processing SQS message:', error);
        // En un entorno de producción, podrías enviar el mensaje a una DLQ
      }
    }
  }
};
