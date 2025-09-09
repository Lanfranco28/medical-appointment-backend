import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { NotificationService, EventPublisher } from '../../domain/repositories/appointment.repository';
import { CountryISO } from '../../domain/entities/appointment.entity';

export class SNSNotificationService implements NotificationService {
  private snsClient: SNSClient;
  private topicArn: string;

  constructor() {
    this.snsClient = new SNSClient({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    this.topicArn = process.env.SNS_TOPIC_ARN || '';
  }

  async sendSNSMessage(message: any, countryISO: CountryISO): Promise<void> {
    const command = new PublishCommand({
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

export class EventBridgePublisher implements EventPublisher {
  private eventBridgeClient: EventBridgeClient;
  private eventBusName: string;

  constructor() {
    this.eventBridgeClient = new EventBridgeClient({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    this.eventBusName = process.env.EVENTBRIDGE_BUS_NAME || '';
  }

  async publishAppointmentCreated(event: any): Promise<void> {
    const command = new PutEventsCommand({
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

  async publishAppointmentProcessed(event: any): Promise<void> {
    const command = new PutEventsCommand({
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
