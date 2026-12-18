# Yahoo Price API

NestJS + TypeScript สำหรับดูราคาตลาดปกติล่าสุดจาก Yahoo Finance ตามรหัสที่ระบุ แสดงข้อความภาษาไทยพร้อมวันและเวลาไทย

- เปิด `/docs` แล้วกด GET → Try it out → ใส่รหัส → Execute
- เรียก `GET /api/price/:symbol` เช่น `/api/price/GC=F`, `/api/price/PTT.BK`, `/api/price/BTC-USD`, `/api/price/THB=X`, `/api/price/%5EGSPC`
- ตรวจสถานะเซิร์ฟเวอร์ที่ `/api/health`

## รันบนเครื่อง

ใช้ Node.js 22 ขึ้นไป รัน `npm ci`, `npm test` และ `npm start` แล้วเปิด http://localhost:3000/docs

## Render

เลือก Node และ branch main ใช้ Build Command `npm ci --include=dev && npm run build` และ Start Command `npm start` ระบบอ่าน PORT จาก Render

## ข้อจำกัด

ใช้ Yahoo Chart แบบไม่เป็นทางการ ไม่มีแหล่งสำรอง ข้อมูลอาจล่าช้าหรือไม่มีราคาสำหรับบางรหัส ราคามาจาก regularMarketPrice และเวลาอ้างอิง regularMarketTime เก็บผลลัพธ์ในหน่วยความจำ 30 วินาทีต่อรหัส หาก Yahoo จำกัดคำขอ ระบบพักการดึงข้อมูลใหม่ 60 วินาที

HTTP 400 หมายถึงรูปแบบผิด 404 หมายถึงไม่พบรหัส และ 503 หมายถึงยังรับราคาไม่ได้ โปรดตรวจสิทธิการใช้ข้อมูลก่อนเผยแพร่ต่อ
