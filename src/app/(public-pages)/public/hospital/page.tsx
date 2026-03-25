"use client";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Badge from "@/components/ui/badge/Badge";
import Image from "next/image";

interface NhsoHospitalSrtDto {
  no: number;
  hCode: string;
  hName: string;
  province: string;
  enabledOp: string;
  enabledIp: string;
}

export default function PublicHospitalPage() {
  const [hospitals, setHospitals] = useState<NhsoHospitalSrtDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetch("/api/nhso/public/hospital");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setHospitals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  const filtered = hospitals.filter((h) => {
    const term = searchTerm.toLowerCase();
    return (
      h.hCode?.toLowerCase().includes(term) ||
      h.hName?.toLowerCase().includes(term) ||
      h.province?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logo/nhso-srt-1.svg"
            alt="NHSO-SRT"
            width={40}
            height={40}
          />
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white/90">
              โรงพยาบาลที่เข้าร่วมโครงการ (สปสช.)
            </h1>

          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="ค้นหาชื่อหรือรหัสโรงพยาบาล..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-4 pr-10 py-2 w-full sm:w-72 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
          <svg
            className="w-4 h-4 absolute right-3 top-2.5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[700px]">
            <Table>
              <TableHeader className="border-b border-gray-200 dark:border-white/[0.05] bg-gray-100 dark:bg-gray-800">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100 w-44 whitespace-nowrap"
                  >
                    รหัส (HCODE)
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100"
                  >
                    ชื่อโรงพยาบาล
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100"
                  >
                    จังหวัด
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100 whitespace-nowrap"
                  >
                    ประเภทการรักษา
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {loading ? (
                  <TableRow>
                    <td
                      className="px-5 py-8 text-center text-gray-500"
                      colSpan={4}
                    >
                      <div className="flex justify-center items-center gap-2">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                        กำลังโหลดข้อมูล...
                      </div>
                    </td>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <td
                      className="px-5 py-8 text-center text-gray-500"
                      colSpan={4}
                    >
                      ไม่พบข้อมูล
                    </td>
                  </TableRow>
                ) : (
                  filtered.map((hospital) => (
                    <TableRow key={hospital.no}>
                      <TableCell className="px-5 py-4 text-start text-theme-xl text-gray-800 dark:text-white/90 font-medium">
                        {hospital.hCode}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-start text-theme-xl text-gray-800 dark:text-white/90 font-medium">
                        {hospital.hName}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-start text-theme-xl text-gray-800 dark:text-white/90 font-medium">
                        {hospital.province}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-start text-theme-sm dark:text-gray-400 flex gap-2">
                        {hospital.enabledOp === "Y" && (
                          <Badge size="sm" color="success">
                            OPD
                          </Badge>
                        )}
                        {hospital.enabledIp === "Y" && (
                          <Badge size="sm" color="info">
                            IPD
                          </Badge>
                        )}
                        {hospital.enabledOp !== "Y" &&
                          hospital.enabledIp !== "Y" && (
                            <Badge size="sm" color="error">
                              ปิดใช้งาน
                            </Badge>
                          )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* หมายเหตุ OPD/IPD */}
      <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800 p-4 text-sm text-gray-600 dark:text-gray-400">
        <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">หมายเหตุ</p>
        <ul className="space-y-1 list-disc list-inside">
          <li><span className="font-medium text-green-600 dark:text-green-400">OPD</span> (ผู้ป่วยนอก) — บริการตรวจรักษาโดยไม่ต้องนอนพักในโรงพยาบาล</li>
          <li><span className="font-medium text-blue-600 dark:text-blue-400">IPD</span> (ผู้ป่วยใน) — บริการรักษาที่ต้องนอนพักในโรงพยาบาล</li>
        </ul>
      </div>

      {/* Footer */}
      {!loading && filtered.length > 0 && (
        <p className="mt-3 text-sm text-gray-400 dark:text-gray-600 text-right">
          แสดง {filtered.length} จาก {hospitals.length} โรงพยาบาล
        </p>
      )}
    </div>
  );
}
