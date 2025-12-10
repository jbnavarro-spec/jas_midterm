import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: mysql.Pool | undefined;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const host = this.configService.get<string>('DB_HOST');
    const port = this.configService.get<number>('DB_PORT');
    const user = this.configService.get<string>('DB_USER');
    const password = this.configService.get<string>('DB_PASSWORD');
    const database = this.configService.get<string>('DB_NAME');

    this.pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    try {
      await this.pool.query('SELECT 1');
      console.log('✅ Database connection successful');

      // ---------------------------------------------------------
      // 🛡️ SAFE MODE (Persist Data)
      // ---------------------------------------------------------

      // 1. Ensure USERS table exists (Do not delete old data)
      const createUsersSQL = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            gender VARCHAR(50) DEFAULT 'unspecified',
            hashedRefreshToken VARCHAR(512) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      await this.pool.query(createUsersSQL);

      // 2. Ensure POSITIONS table exists (Do not delete old data)
      const createPositionsSQL = `
        CREATE TABLE IF NOT EXISTS positions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NULL,
            position_code VARCHAR(50) NOT NULL,
            position_name VARCHAR(255) NOT NULL,
            description TEXT NULL,
            salary DECIMAL(10,2) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      await this.pool.query(createPositionsSQL);
      
      console.log('✅ Database Tables Verified (Data Persisted)');
      // ---------------------------------------------------------

    } catch (error) {
      console.error('❌ Database Error:', error);
    }
  }

  async onModuleDestroy() {
    if (this.pool) await this.pool.end();
  }

  getPool() {
    if (!this.pool) throw new Error('Database pool not initialized');
    return this.pool;
  }
}