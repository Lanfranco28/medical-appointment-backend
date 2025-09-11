"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const client_eventbridge_1 = require("@aws-sdk/client-eventbridge");
const eventBridge = new client_eventbridge_1.EventBridgeClient({ region: process.env.AWS_REGION || 'us-east-1' });
const handler = async (event) => {
    console.log('🇨🇱 AppointmentCl handler - Processing Chile appointments:', JSON.stringify(event, null, 2));
    for (const record of event.Records) {
        try {
            const message = JSON.parse(record.body);
            const appointmentData = JSON.parse(message.Message);
            console.log('🏥 Processing appointment for Chile:', appointmentData);
            // Simular procesamiento específico para Chile
            // Aquí podrías agregar lógica específica como validaciones diferentes, cálculos, etc.
            await new Promise(resolve => setTimeout(resolve, 1500)); // Chile toma un poco más de tiempo
            console.log(`✅ Chile appointment processed successfully: ${appointmentData.id}`);
            // Publicar evento de completado a EventBridge
            const eventParams = {
                Entries: [{
                        Source: 'appointment.service',
                        DetailType: 'Appointment Processed',
                        Detail: JSON.stringify({
                            appointmentId: appointmentData.id,
                            insuredId: appointmentData.insuredId,
                            countryISO: 'CL',
                            status: 'completed',
                            processedAt: new Date().toISOString()
                        }),
                        EventBusName: process.env.EVENTBRIDGE_BUS_NAME
                    }]
            };
            await eventBridge.send(new client_eventbridge_1.PutEventsCommand(eventParams));
            console.log(`📤 Event published for Chile appointment: ${appointmentData.id}`);
        }
        catch (error) {
            console.error('❌ Error processing CL appointment:', error);
            throw error;
        }
    }
};
exports.handler = handler;
