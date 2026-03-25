"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function CreateUserPage() {
  const { fetchWithAuth, roles, isLoading } = useAuth();
  const router = useRouter();

  const [roleOptions, setRoleOptions] = useState<{ id: number; name: string }[]>([]);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [roleId, setRoleId] = useState("");

  const [generatedPassword, setGeneratedPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading before checking roles
    if (isLoading) return;

    if (!roles.includes("ROLE_ADMIN")) {
      router.replace("/unauthorized");
      return;
    }

    const fetchRoles = async () => {
      try {
        const res = await fetchWithAuth("/api/auth/roles");
        if (res.ok) {
          const data = await res.json();
          setRoleOptions(data);
        }
      } catch (err) {
        console.error("Failed to load roles", err);
      }
    };
    fetchRoles();
  }, [fetchWithAuth, roles, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRoleId = parseInt(roleId, 10);
    if (!username || !roleId || isNaN(parsedRoleId)) {
       setError("กรุณากรอก Username และเลือก Role");
       return;
    }

    setLoading(true);
    setError("");
    setGeneratedPassword("");

    try {
      const res = await fetchWithAuth("/api/auth/admin/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          description,
          roleId: parsedRoleId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPassword(data.password);
        setUsername("");
        setEmail("");
        setDescription("");
        setRoleId("");
      } else {
        const errData = await res.json();
        setError(errData.message || "Failed to create user.");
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
              สร้างผู้ใช้งานใหม่ (Administrator)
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
                  <h4 className="text-xl font-bold mb-2">สร้างสำเร็จ!</h4>
                  <p className="mb-2">คัดลอกรหัสผ่านนี้ส่งให้ผู้ใช้งาน (ระบบจะสร้างเพียงครั้งเดียวและบังคับเปลี่ยนเมื่อเข้าสู่ระบบครั้งแรก)</p>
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

              <div className="mb-4.5">
                <label className="mb-2.5 block text-black dark:text-white">
                  อีเมล (Email)
                </label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="mb-4.5">
                <label className="mb-2.5 block text-black dark:text-white">
                  รายละเอียดเพิ่มเติม (Description)
                </label>
                <textarea
                  placeholder="Enter description (optional)"
                  className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                ></textarea>
              </div>

              <div className="mb-4.5">
                <label className="mb-2.5 block text-black dark:text-white">
                  บทบาท (Role) <span className="text-meta-1">*</span>
                </label>
                <div className="relative z-20 bg-transparent dark:bg-form-input">
                  <select
                    className="relative z-20 w-full appearance-none rounded border border-stroke bg-transparent py-3 px-5 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary"
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    required
                  >
                    <option value="" disabled className="text-body dark:text-bodydark">
                      Select a role
                    </option>
                    {roleOptions.map((r) => (
                      <option key={r.id} value={r.id} className="text-body dark:text-bodydark">
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <span className="absolute top-1/2 right-4 z-30 -translate-y-1/2">
                    <svg
                      className="fill-current"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g opacity="0.8">
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M5.29289 8.29289C5.68342 7.90237 6.31658 7.90237 6.70711 8.29289L12 13.5858L17.2929 8.29289C17.6834 7.90237 18.3166 7.90237 18.7071 8.29289C19.0976 8.68342 19.0976 9.31658 18.7071 9.70711L12.7071 15.7071C12.3166 16.0976 11.6834 16.0976 11.2929 15.7071L5.29289 9.70711C4.90237 9.31658 4.90237 8.68342 5.29289 8.29289Z"
                          fill=""
                        ></path>
                      </g>
                    </svg>
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full justify-center rounded bg-blue-500 p-3 font-medium text-gray hover:bg-opacity-90"
                disabled={loading}
              >
                {loading ? "กำลังสร้าง..." : "สร้างผู้ใช้งาน"}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}
