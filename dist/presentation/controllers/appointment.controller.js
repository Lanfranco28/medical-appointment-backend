"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentController = void 0;
const appointment_use_cases_1 = require("../../application/use-cases/appointment.use-cases");
const dynamodb_appointment_repository_1 = require("../../infrastructure/repositories/dynamodb-appointment.repository");
const aws_services_1 = require("../../infrastructure/services/aws-services");
class AppointmentController {
    constructor() {
        const appointmentRepository = new dynamodb_appointment_repository_1.DynamoDBAppointmentRepository();
        const notificationService = new aws_services_1.SNSNotificationService();
        this.createAppointmentUseCase = new appointment_use_cases_1.CreateAppointmentUseCase(appointmentRepository, notificationService);
        this.getAppointmentsByInsuredUseCase = new appointment_use_cases_1.GetAppointmentsByInsuredUseCase(appointmentRepository);
    }
    async createAppointment(event) {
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
            const request = JSON.parse(event.body);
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
        }
        catch (error) {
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
    async getAppointmentsByInsured(event) {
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
        }
        catch (error) {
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
exports.AppointmentController = AppointmentController;
