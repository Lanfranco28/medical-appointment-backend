import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { CreateAppointmentUseCase, GetAppointmentsByInsuredUseCase } from '../../application/use-cases/appointment.use-cases';
import { DynamoDBAppointmentRepository } from '../../infrastructure/repositories/dynamodb-appointment.repository';
import { SNSNotificationService } from '../../infrastructure/services/aws-services';
import { CreateAppointmentRequest } from '../../domain/entities/appointment.entity';

export class AppointmentController {
  private createAppointmentUseCase: CreateAppointmentUseCase;
  private getAppointmentsByInsuredUseCase: GetAppointmentsByInsuredUseCase;

  constructor() {
    const appointmentRepository = new DynamoDBAppointmentRepository();
    const notificationService = new SNSNotificationService();
    
    this.createAppointmentUseCase = new CreateAppointmentUseCase(
      appointmentRepository,
      notificationService
    );
    
    this.getAppointmentsByInsuredUseCase = new GetAppointmentsByInsuredUseCase(
      appointmentRepository
    );
  }

  async createAppointment(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    try {
      if (!event.body) {
        return {
          statusCode: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
          },
          body: JSON.stringify({
            error: 'Request body is required'
          })
        };
      }

      const request: CreateAppointmentRequest = JSON.parse(event.body);
      const response = await this.createAppointmentUseCase.execute(request);

      return {
        statusCode: 201,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
        },
        body: JSON.stringify(response)
      };
    } catch (error) {
      console.error('Error creating appointment:', error);
      
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
        },
        body: JSON.stringify({
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      };
    }
  }

  async getAppointmentsByInsured(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    try {
      const insuredId = event.pathParameters?.insuredId;
      
      if (!insuredId) {
        return {
          statusCode: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
          },
          body: JSON.stringify({
            error: 'InsuredId parameter is required'
          })
        };
      }

      const response = await this.getAppointmentsByInsuredUseCase.execute(insuredId);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
        },
        body: JSON.stringify(response)
      };
    } catch (error) {
      console.error('Error getting appointments:', error);
      
      return {
        statusCode: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
        },
        body: JSON.stringify({
          error: 'Internal server error'
        })
      };
    }
  }
}
