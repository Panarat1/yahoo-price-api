import { Controller, Get, Header, HttpException, Inject, Param, Redirect, Res } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiParam, ApiProduces } from '@nestjs/swagger';
import { ServerResponse } from 'node:http';
import { PriceService } from './price.service.js';

@Controller()
export class PriceController {
  constructor(@Inject(PriceService) private readonly service: PriceService) {}

  @ApiExcludeEndpoint()
  @Get()
  @Redirect('/docs')
  home() {}

  @Get('api/health')
  health() { return 'ok'; }

  @Get('api/price/:symbol')
  @ApiParam({ name: 'symbol', example: 'GC=F', type: String })
  @ApiProduces('text/plain')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  async price(@Param('symbol') symbol: string, @Res({ passthrough: true }) res: ServerResponse) {
    try {
      return await this.service.getPrice(symbol);
    } catch (error) {
      res.statusCode = error instanceof HttpException ? error.getStatus() : 503;
      if (res.statusCode === 400) return 'รูปแบบรหัสไม่ถูกต้อง';
      if (res.statusCode === 404) return 'ไม่พบรหัสนี้ใน Yahoo Finance';
      return 'ดึงราคาจาก Yahoo Finance ไม่ได้ กรุณาลองใหม่ภายหลัง';
    }
  }
}
