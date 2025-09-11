"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBAppointmentRepository = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const appointment_entity_1 = require("../../domain/entities/appointment.entity");
class DynamoDBAppointmentRepository {
    constructor() {
        const dynamoClient = new client_dynamodb_1.DynamoDBClient({
            region: process.env.AWS_REGION || 'us-east-1'
        });
        this.client = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoClient);
        this.tableName = process.env.APPOINTMENTS_TABLE || 'appointments';
    }
    async save(appointment) {
        const command = new lib_dynamodb_1.PutCommand({
            TableName: this.tableName,
            Item: {
                id: appointment.id,
                insuredId: appointment.insuredId,
                scheduleId: appointment.scheduleId,
                countryISO: appointment.countryISO,
                status: appointment.status,
                createdAt: appointment.createdAt.toISOString(),
                updatedAt: appointment.updatedAt.toISOString(),
                completedAt: appointment.completedAt?.toISOString()
            }
        });
        await this.client.send(command);
    }
    async findById(id) {
        const command = new lib_dynamodb_1.GetCommand({
            TableName: this.tableName,
            Key: { id }
        });
        const result = await this.client.send(command);
        if (!result.Item) {
            return null;
        }
        return this.mapToAppointment(result.Item);
    }
    async findByInsuredId(insuredId) {
        const command = new lib_dynamodb_1.QueryCommand({
            TableName: this.tableName,
            IndexName: 'InsuredIdIndex',
            KeyConditionExpression: 'insuredId = :insuredId',
            ExpressionAttributeValues: {
                ':insuredId': insuredId
            }
        });
        const result = await this.client.send(command);
        return result.Items?.map(item => this.mapToAppointment(item)) || [];
    }
    async updateStatus(id, status) {
        let updateExpression = 'SET #status = :status, updatedAt = :updatedAt';
        const expressionAttributeNames = { '#status': 'status' };
        const expressionAttributeValues = {
            ':status': status,
            ':updatedAt': new Date().toISOString()
        };
        if (status === appointment_entity_1.AppointmentStatus.COMPLETED) {
            updateExpression += ', completedAt = :completedAt';
            expressionAttributeValues[':completedAt'] = new Date().toISOString();
        }
        const command = new lib_dynamodb_1.UpdateCommand({
            TableName: this.tableName,
            Key: { id },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues
        });
        await this.client.send(command);
    }
    mapToAppointment(item) {
        return {
            id: item.id,
            insuredId: item.insuredId,
            scheduleId: item.scheduleId,
            countryISO: item.countryISO,
            status: item.status,
            createdAt: new Date(item.createdAt),
            updatedAt: new Date(item.updatedAt),
            completedAt: item.completedAt ? new Date(item.completedAt) : undefined
        };
    }
}
exports.DynamoDBAppointmentRepository = DynamoDBAppointmentRepository;
