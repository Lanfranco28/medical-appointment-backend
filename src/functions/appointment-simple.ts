import { APIGatewayProxyEvent, APIGatewayProxyResult, SQSEvent } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';

// Mock storage para desarrollo local
const mockAppointments: any[] = [];

export const handler = async (event: APIGatewayProxyEvent | SQSEvent): Promise<APIGatewayProxyResult | void> => {
  console.log('Event received:', JSON.stringify(event, null, 2));

  // Manejar eventos de API Gateway
  if ('httpMethod' in event) {
    const apiEvent = event as APIGatewayProxyEvent;
    
    if (apiEvent.httpMethod === 'POST' && apiEvent.path === '/appointment') {
      return await createAppointment(apiEvent);
    }
    
    if (apiEvent.httpMethod === 'GET' && apiEvent.path.startsWith('/appointment/')) {
      return await getAppointments(apiEvent);
    }
  }

  // Manejar eventos SQS (completion)
  if ('Records' in event) {
    const sqsEvent = event as SQSEvent;
    await handleCompletionEvents(sqsEvent);
  }
};

async function createAppointment(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const body = JSON.parse(event.body || '{}');
    const { insuredId, scheduleId, countryISO } = body;

    // Validaciones básicas
    if (!insuredId || !scheduleId || !countryISO) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Missing required fields: insuredId, scheduleId, countryISO' })
      };
    }

    if (!/^\d{5}$/.test(insuredId)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'InsuredId debe tener exactamente 5 dígitos' })
      };
    }

    if (!['PE', 'CL'].includes(countryISO)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'CountryISO debe ser PE o CL' })
      };
    }

    // Crear appointment
    const appointment = {
      id: uuidv4(),
      insuredId,
      scheduleId,
      countryISO,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Guardar en mock storage
    mockAppointments.push(appointment);

    console.log(`📋 Appointment created: ${appointment.id} for ${countryISO}`);

    // Simular procesamiento asíncrono
    setTimeout(() => {
      const index = mockAppointments.findIndex(a => a.id === appointment.id);
      if (index !== -1) {
        mockAppointments[index].status = 'completed';
        mockAppointments[index].updatedAt = new Date().toISOString();
        mockAppointments[index].completedAt = new Date().toISOString();
        console.log(`✅ Appointment ${appointment.id} marked as completed`);
      }
    }, 3000); // 3 segundos para simular procesamiento

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: appointment.id,
        message: 'El agendamiento está en proceso',
        status: appointment.status
      })
    };

  } catch (error) {
    console.error('Error creating appointment:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
}

async function getAppointments(event:APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const insuredId = event.pathParameters?.insuredId;

    if (!insuredId) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'InsuredId is required' })
      };
    }

    if (!/^\d{5}$/.test(insuredId)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'InsuredId debe tener exactamente 5 dígitos' })
      };
    }

    // Filtrar appointments por insuredId
    const userAppointments = mockAppointments.filter(a => a.insuredId === insuredId);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appointments: userAppointments,
        total: userAppointments.length
      })
    };

  } catch (error) {
    console.error('Error getting appointments:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
}

async function handleCompletionEvents(event: SQSEvent): Promise<void> {
  // En desarrollo local, esto no se ejecutará ya que no tenemos SQS real
  console.log('SQS Event received (mock):', JSON.stringify(event, null, 2));
}
