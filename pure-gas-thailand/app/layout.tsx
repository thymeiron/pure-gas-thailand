import type { Metadata } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
export const metadata: Metadata = {
  title: 'PURE GAS Thailand | แผนที่เบนซิน 95 แท้ และแก๊สโซฮอล์ 98+',
  description: 'แผนที่ชุมชนค้นหาปั๊มเบนซิน 95 แท้ (ไม่มีเอทานอล) และแก๊สโซฮอล์ 98+ (มีเอทานอล) พร้อมข้อมูลที่ช่วยกันตรวจสอบทั่วประเทศไทย',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
