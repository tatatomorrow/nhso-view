"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

interface Employee {
  perCode: string;
  firstNameTh: string;
  lastNameTh: string;
  orgFactionName: string;
  posMgtNameTh: string;
  perTypeName: string;
}

export default function EmployeeSearchForm() {
  const { fetchWithAuth } = useAuth();
  const [perCode, setPerCode] = useState("");
  const [firstNameTh, setFirstNameTh] = useState("");
  const [lastNameTh, setLastNameTh] = useState("");
  const [results, setResults] = useState<Employee[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClear = () => {
    setPerCode("");
    setFirstNameTh("");
    setLastNameTh("");
    setResults([]);
    setSearched(false);
    setError(null);
  };

  const handleSearch = async () => {
    // Validate at least 1 param
    if (!perCode.trim() && !firstNameTh.trim() && !lastNameTh.trim()) {
      setError("กรุณากรอกเงื่อนไขอย่างน้อย 1 อย่าง");
      return;
    }

    setError(null);
    setLoading(true);
    setSearched(true);

    try {
      const params = new URLSearchParams();
      if (perCode.trim()) params.append("perCode", perCode.trim());
      if (firstNameTh.trim()) params.append("firstNameTh", firstNameTh.trim());
      if (lastNameTh.trim()) params.append("lastNameTh", lastNameTh.trim());

      const res = await fetchWithAuth(`/api/employees/search?${params.toString()}`);

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการค้นหา"
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:placeholder:text-white/30";

  return (
    <>
      {/* Search Form */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              รหัสพนักงาน
            </label>
            <input
              type="text"
              placeholder="กรอกรหัสพนักงาน"
              value={perCode}
              onChange={(e) => setPerCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              ชื่อ
            </label>
            <input
              type="text"
              placeholder="กรอกชื่อ"
              value={firstNameTh}
              onChange={(e) => setFirstNameTh(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              นามสกุล
            </label>
            <input
              type="text"
              placeholder="นามสกุล"
              value={lastNameTh}
              onChange={(e) => setLastNameTh(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className={inputClass}
            />
          </div>
        </div>

        {/* Validation error */}
        {error && (
          <div className="mt-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={handleClear}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/3"
          >
            ล้างค่า
          </button>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? "กำลังค้นหา..." : "ค้นหา"}
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800 lg:px-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            ผลลัพธ์การค้นหา
            {searched && results.length > 0 && (
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({results.length} รายการ)
              </span>
            )}
          </h2>
        </div>
        <div className="p-5 lg:p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    รหัสพนักงาน
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    ชื่อ-นามสกุล
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    หน่วยงาน
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    ตำแหน่ง
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    สถานะ
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-400 dark:text-gray-500"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          className="h-5 w-5 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        กำลังค้นหา...
                      </div>
                    </td>
                  </tr>
                ) : searched && results.length > 0 ? (
                  results.map((emp, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/3"
                    >
                      <td className="px-4 py-3 text-gray-800 dark:text-white/90">
                        {emp.perCode}
                      </td>
                      <td className="px-4 py-3 text-gray-800 dark:text-white/90">
                        {emp.firstNameTh} {emp.lastNameTh}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {emp.orgFactionName}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {emp.posMgtNameTh}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {emp.perTypeName}
                      </td>
                    </tr>
                  ))
                ) : searched ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-400 dark:text-gray-500"
                    >
                      ไม่พบข้อมูลพนักงาน
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-400 dark:text-gray-500"
                    >
                      กรุณากรอกเงื่อนไขและกดค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
