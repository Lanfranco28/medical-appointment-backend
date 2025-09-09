import mysql from 'mysql2/promise';
import { ScheduleRepository } from '../../domain/repositories/appointment.repository';
import { CountryISO } from '../../domain/entities/appointment.entity';

export class MySQLScheduleRepository implements ScheduleRepository {
  private getConnection(countryISO: CountryISO) {
    const config = countryISO === CountryISO.PE ? {
      host: process.env.MYSQL_PE_HOST,
      user: process.env.MYSQL_PE_USER,
      password: process.env.MYSQL_PE_PASSWORD,
      database: process.env.MYSQL_PE_DATABASE
    } : {
      host: process.env.MYSQL_CL_HOST,
      user: process.env.MYSQL_CL_USER,
      password: process.env.MYSQL_CL_PASSWORD,
      database: process.env.MYSQL_CL_DATABASE
    };

    return mysql.createConnection(config);
  }

  async findById(scheduleId: number, countryISO: CountryISO): Promise<any> {
    const connection = await this.getConnection(countryISO);
    
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM schedules WHERE scheduleId = ?',
        [scheduleId]
      );
      
      return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    } finally {
      await connection.end();
    }
  }

  async saveAppointment(appointmentData: any, countryISO: CountryISO): Promise<void> {
    const connection = await this.getConnection(countryISO);
    
    try {
      await connection.execute(
        `INSERT INTO appointments 
         (appointmentId, insuredId, scheduleId, centerId, specialtyId, medicId, appointmentDate, status, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          appointmentData.appointmentId,
          appointmentData.insuredId,
          appointmentData.scheduleId,
          appointmentData.centerId || 1, // valor por defecto
          appointmentData.specialtyId || 1, // valor por defecto
          appointmentData.medicId || 1, // valor por defecto
          appointmentData.appointmentDate || new Date(),
          'confirmed',
          new Date()
        ]
      );
    } finally {
      await connection.end();
    }
  }
}
