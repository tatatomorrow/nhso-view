"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const { fetchWithAuth, roles, isLoading } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!roles.includes("ROLE_ADMIN")) {
      router.replace("/unauthorized");
    }
  }, [isLoading, roles, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("กรุณากรอก Username");
      return;
    }

    setLoading(true);
    setError("");
    setGeneratedPassword("");

    try {
      const res = await fetchWithAuth("/api/auth/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPassword(data.password);
        setUsername("");
      } else {
        const errData = await res.json();
        setError(errData.message || "เกิดข้อผิดพลาด");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-9">
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
          <h3 className="font-medium text-black dark:text-white">
            รีเซ็ตรหัสผ่าน (Administrator)
          </h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6.5">

            {error && (
              <div className="mb-4 bg-meta-1 text-white p-3 rounded">
                {error}
              </div>
            )}

            {generatedPassword && (
              <div className="mb-4 bg-success text-black p-4 rounded text-center shadow-lg">
                <h4 className="text-xl font-bold mb-2">รีเซ็ตสำเร็จ!</h4>
                <p className="mb-2">คัดลอกรหัสผ่านนี้ส่งให้ผู้ใช้งาน (ระบบจะบังคับเปลี่ยนเมื่อเข้าสู่ระบบครั้งถัดไป)</p>
                <code className="bg-white text-black p-2 rounded text-lg font-mono">
                  {generatedPassword}
                </code>
              </div>
            )}

            <div className="mb-4.5">
              <label className="mb-2.5 block text-black dark:text-white">
                ชื่อผู้ใช้ (Username) <span className="text-meta-1">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter username"
                className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="flex w-full justify-center rounded bg-blue-500 p-3 font-medium text-gray hover:bg-opacity-90"
              disabled={loading}
            >
              {loading ? "กำลังรีเซ็ต..." : "รีเซ็ตรหัสผ่าน"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
