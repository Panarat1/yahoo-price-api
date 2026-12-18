import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { cached } from './cache.js';

@Injectable()
export class PriceService {
  private retryAfter = 0;

  getPrice(input: string) {
    // รับเฉพาะรหัสสินทรัพย์ ไม่รับ URL จากผู้ใช้
    if (!/^[A-Za-z0-9^][A-Za-z0-9.^=_-]{0,39}$/.test(input))
      throw new BadRequestException('รูปแบบรหัสไม่ถูกต้อง');
    const symbol = input.toUpperCase();
    return cached(symbol, 30, () => this.fetchPrice(symbol));
  }

  private async fetchPrice(symbol: string) {
    if (Date.now() < this.retryAfter) throw new ServiceUnavailableException();
    const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' +
      encodeURIComponent(symbol) + '?range=1d&interval=5m';
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; YahooPriceAPI/1.0)',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (response.status === 404) throw new NotFoundException();
    if (response.status === 429) this.retryAfter = Date.now() + 60000;
    if (!response.ok) throw new ServiceUnavailableException();

    // ใช้เวลาและสกุลเงินของราคาจาก Yahoo
    const data = await response.json();
    const meta = data.chart?.result?.[0]?.meta;
    if (meta?.symbol?.toUpperCase() !== symbol || !Number.isFinite(meta.regularMarketPrice))
      throw new ServiceUnavailableException();

    const price = meta.regularMarketPrice.toLocaleString('en-US', {
      minimumFractionDigits: 2, maximumFractionDigits: 12,
    });
    const unit = meta.currency ? ' ' + meta.currency : '';
    const time = meta.regularMarketTime > 0
      ? new Date(meta.regularMarketTime * 1000).toLocaleString('en-GB', { timeZone: 'Asia/Bangkok' }) + ' น. (เวลาไทย)'
      : 'ไม่ระบุเวลาอัปเดต';
    return symbol + ' ราคาล่าสุด ' + price + unit + ' • ' + time;
  }
}
