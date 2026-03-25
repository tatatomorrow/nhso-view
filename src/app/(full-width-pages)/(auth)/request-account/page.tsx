import RequestAccountForm from "@/components/auth/RequestAccountForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "ร้องขอเปิดบัญชีผู้ใช้งาน | NHSO Viewer",
  description: "หน้าสำหรับร้องขอเปิดบัญชีผู้ใช้งานระบบ NHSO Viewer",
};

export default function RequestAccount() {
  return <RequestAccountForm />;
}
