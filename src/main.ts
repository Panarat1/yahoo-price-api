import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { PriceController } from './price.controller.js';
import { PriceService } from './price.service.js';

@Module({ controllers: [PriceController], providers: [PriceService] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ methods: ['GET'] });
  const config = new DocumentBuilder()
    .setTitle('Yahoo Price API')
    .setDescription('ใส่รหัส Yahoo Finance เช่น GC=F, BTC-USD, NVDA, PTT.BK, THB=X หรือ ^GSPC ราคาตลาดปกติอาจล่าช้า')
    .setVersion('1.0.0')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
bootstrap();
