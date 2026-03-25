# NHSO-SRT View

ระบบแสดงผลข้อมูลการจ่ายเงินและโรงพยาบาลที่เข้าร่วมโครงการ สปสช. สำหรับการรถไฟแห่งประเทศไทย (SRT)

## Tech Stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Font:** Sarabun (Google Fonts)

## Features

- **การจ่ายเงิน (Master)** — ดูรายการรอบบิลและรายละเอียดคิวจ่ายเงิน สปสช.
- **โรงพยาบาลที่เข้าร่วม** — ตารางโรงพยาบาลพร้อมค้นหา แสดงประเภทการรักษา (OPD/IPD)
- **หน้า Public** — หน้าสาธารณะสำหรับตรวจสอบรายชื่อโรงพยาบาลโดยไม่ต้อง login
- **ระบบ Admin** — สร้างผู้ใช้งาน, รีเซ็ตรหัสผ่าน
- **Authentication** — JWT-based auth ผ่าน httpOnly cookie พร้อม auto-refresh token
- **Role-based Access** — ROLE_ADMIN, ROLE_USER, ROLE_HOSPITAL
- **Dark Mode**
- **Responsive Sidebar**

## Getting Started

### Prerequisites

- Node.js 18.x or later (แนะนำ 20.x+)

### Installation

```bash
git clone https://github.com/tatatomorrow/nhso-view.git
cd nhso-view
npm install
```

### Environment Variables

สร้างไฟล์ `.env.local`:

```env
KONG_BASE_URL=http://127.0.0.1:8080
```

### Development

```bash
npm run dev
```

เปิด [http://localhost:3001](http://localhost:3001)

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── (admin)/          # หน้าที่ต้อง login (มี Sidebar)
│   │   ├── nhso/
│   │   │   ├── master/   # การจ่ายเงิน
│   │   │   └── hospital/ # โรงพยาบาลที่เข้าร่วม
│   │   └── admin/        # จัดการผู้ใช้ (ROLE_ADMIN)
│   ├── (full-width-pages)/ # Auth pages (signin, signup)
│   ├── (public-pages)/   # หน้าสาธารณะ
│   └── api/              # API Routes (proxy ไป Kong)
├── context/              # SidebarContext, AuthContext, ThemeContext
├── layout/               # AppSidebar, AppHeader, Backdrop
├── components/           # UI Components
└── lib/                  # serverAuth (Kong proxy + token refresh)
```

## License

MIT
