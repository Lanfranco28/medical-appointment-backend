"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventBridgePublisher = exports.SNSNotificationService = void 0;
const client_sns_1 = require("@aws-sdk/client-sns");
const client_eventbridge_1 = require("@aws-sdk/client-eventbridge");
class SNSNotificationService {
    constructor() {
        this.snsClient = new client_sns_1.SNSClient({
            region: process.env.AWS_REGION || 'us-east-1'
        });
        this.topicArn = process.env.SNS_TOPIC_ARN || '';
    }
    async sendSNSMessage(message, countryISO) {
        const command = new client_sns_1.PublishCommand({
            TopicArn: this.topicArn,
            Message: JSON.stringify(message),
            MessageAttributes: {
                countryISO: {
                    DataType: 'String',
                    StringValue: countryISO
                }
            }
        });
        await this.snsClient.send(command);
    }
}
exports.SNSNotificationService = SNSNotificationService;
class EventBridgePublisher {
    constructor() {
        this.eventBridgeClient = new client_eventbridge_1.EventBridgeClient({
            region: process.env.AWS_REGION || 'us-east-1'
        });
        this.eventBusName = process.env.EVENTBRIDGE_BUS_NAME || '';
    }
    async publishAppointmentCreated(event) {
        const command = new client_eventbridge_1.PutEventsCommand({
            Entries: [
                {
                    Source: 'appointment.service',
                    DetailType: 'Appointment Created',
                    Detail: JSON.stringify(event),
                    EventBusName: this.eventBusName
                }
            ]
        });
        await this.eventBridgeClient.send(command);
    }
    async publishAppointmentProcessed(event) {
        const command = new client_eventbridge_1.PutEventsCommand({
            Entries: [
                {
                    Source: 'appointment.service',
                    DetailType: 'Appointment Processed',
                    Detail: JSON.stringify(event),
                    EventBusName: this.eventBusName
                }
            ]
        });
        await this.eventBridgeClient.send(command);
    }
}
exports.EventBridgePublisher = EventBridgePublisher;
