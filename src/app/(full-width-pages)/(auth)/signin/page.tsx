import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "ระบบตรวจข้อมูลเบิกจ่ายตรง การรถไฟ กับ สปสช.",
  description: "ระบบตรวจข้อมูลเบิกจ่ายตรง การรถไฟ กับ สปสช.",
};

export default function SignIn() {
  return <SignInForm />;
}
