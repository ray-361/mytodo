import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User, Category, Task, Tag, AiInteraction, Setting } from './entities';
import { TasksModule, CategoriesModule, SettingsModule, AiModule } from './modules';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    
    // 数据库模块
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'mytodo'),
        password: configService.get('DB_PASSWORD', 'mytodo_password_2026'),
        database: configService.get('DB_DATABASE', 'mytodo_db'),
        entities: [User, Category, Task, Tag, AiInteraction, Setting],
        synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),
    // 业务模块
    TasksModule,
    CategoriesModule,
    SettingsModule,
    AiModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
