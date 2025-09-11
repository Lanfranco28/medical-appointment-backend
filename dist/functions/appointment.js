"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const appointment_controller_1 = require("../presentation/controllers/appointment.controller");
const appointment_use_cases_1 = require("../application/use-cases/appointment.use-cases");
const dynamodb_appointment_repository_1 = require("../infrastructure/repositories/dynamodb-appointment.repository");
const appointmentController = new appointment_controller_1.AppointmentController();
const appointmentRepository = new dynamodb_appointment_repository_1.DynamoDBAppointmentRepository();
const completeAppointmentUseCase = new appointment_use_cases_1.CompleteAppointmentUseCase(appointmentRepository);
const handler = async (event) => {
    console.log('Event received:', JSON.stringify(event, null, 2));
    // Manejar eventos de API Gateway
    if ('httpMethod' in event) {
        const apiEvent = event;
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
        const sqsEvent = event;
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
            }
            catch (error) {
                console.error('Error processing SQS message:', error);
                // En un entorno de producción, podrías enviar el mensaje a una DLQ
            }
        }
    }
};
exports.handler = handler;
