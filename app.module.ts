import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // <--- IMPORTANT IMPORT
import { DatabaseModule } from './src/database/database.module';
import { UsersModule } from './src/users/users.module';
import { AuthModule } from './src/auth/auth.module';
import { PositionsModule } from './src/positions/positions.module';

@Module({
  imports: [
    // This loads the .env file globally so all modules can see it
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env', 
    }),
    
    DatabaseModule,
    UsersModule,
    AuthModule,
    PositionsModule,
  ],
})
export class AppModule {}