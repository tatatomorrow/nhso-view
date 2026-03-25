"use client";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";

interface AccessAccountRequest {
  fullName: string;
  email: string;
  hcode: string;
  hospitalName: string;
  phoneNumber: string;
}

export default function RequestAccountForm() {
  const [formData, setFormData] = useState<AccessAccountRequest>({
    fullName: "",
    email: "",
    hcode: "",
    hospitalName: "",
    phoneNumber: ""
  });
  const [error, setError] = useState<string | null>(null);
  const [hcodeError, setHcodeError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hcodeChecking, setHcodeChecking] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ตรวจสอบ hcode กับฐานข้อมูลเมื่อกรอกครบ 5 หลัก (ตัวเลขเท่านั้น)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!/^\d{5}$/.test(formData.hcode)) {
      setHcodeError(null);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setHcodeChecking(true);
      try {
        const res = await fetch(`/api/nhso/public/check-hcode?hcode=${formData.hcode}`);
        if (res.status === 404) {
          setHcodeError("ไม่มีรหัสนี้อยู่ในระบบ");
        } else {
          setHcodeError(null);
        }
      } catch {
        setHcodeError(null);
      } finally {
        setHcodeChecking(false);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [formData.hcode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.hcode || !formData.hospitalName || !formData.phoneNumber) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email)) {
      setError("รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }
    if (!/^\d{5}$/.test(formData.hcode)) {
      setError("รหัสสถานพยาบาล (HCODE) ต้องเป็นตัวเลข 5 หลักเท่านั้น");
      return;
    }
    if (hcodeError) {
      setError(hcodeError);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/request-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "ไม่สามารถส่งคำร้องขอได้");
      }
      setSuccess(`การร้องขอสำเร็จ ระบบจะแจ้งผลการสร้างผู้ใช้งานไปที่ Email: ${formData.email}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถส่งคำร้องขอได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          {!success && (
            <div className="mb-5 sm:mb-8">
              <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                ร้องขอเปิดบัญชีผู้ใช้งาน
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                กรุณากรอกข้อมูลเพื่อร้องขอเปิดบัญชีผู้ใช้งานระบบ NHSO Viewer
              </p>
            </div>
          )}

          {success ? (
            <div className="rounded-xl bg-green-50 px-8 py-7 border border-green-200 dark:bg-green-500/10 dark:border-green-500/20">
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-0.5">
                  <svg className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-semibold text-green-700 dark:text-green-400 mb-1">
                    ส่งคำร้องขอสำเร็จ
                  </p>
                  <p className="text-base text-green-700 dark:text-green-400">{success}</p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div>
                  <Label>
                    ชื่อ-นามสกุล <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    name="fullName"
                    placeholder="กรอกชื่อ-นามสกุล"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>
                    อีเมล <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    name="email"
                    placeholder="กรอกอีเมล"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>
                    รหัสโรงพยาบาล (HCODE) <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    name="hcode"
                    placeholder="กรอก HCODE 5 หลัก (ตัวเลขเท่านั้น)"
                    type="text"
                    maxLength={5}
                    value={formData.hcode}
                    onChange={handleChange}
                  />
                  {hcodeChecking && (
                    <p className="mt-1 text-sm text-gray-400">กำลังตรวจสอบรหัส...</p>
                  )}
                  {hcodeError && !hcodeChecking && (
                    <p className="mt-1 text-sm text-error-500">{hcodeError}</p>
                  )}
                </div>
                <div>
                  <Label>
                    ชื่อสถานพยาบาล <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    name="hospitalName"
                    placeholder="กรอกชื่อสถานพยาบาล"
                    type="text"
                    value={formData.hospitalName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>
                    เบอร์โทรศัพท์ <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    name="phoneNumber"
                    placeholder="กรอกเบอร์โทรศัพท์"
                    type="text"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                  />
                </div>

                {error && (
                  <div className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-600 dark:bg-red-500/10 dark:text-red-400">
                    {error}
                  </div>
                )}

                <div>
                  <Button className="w-full" size="sm" disabled={loading || !!hcodeError || hcodeChecking}>
                    {loading ? "กำลังส่งข้อมูล..." : "ส่งคำร้องขอ"}
                  </Button>
                </div>
              </div>
            </form>
          )}

          <div className="mt-5 sm:mt-8 flex justify-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              มีบัญชีอยู่แล้ว?{" "}
              <Link
                href="/signin"
                className="font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400 dark:hover:text-brand-300 transition-colors"
              >
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
