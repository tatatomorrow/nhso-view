"use client";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import Badge from "../../../../components/ui/badge/Badge";

import { useAuth } from "@/context/AuthContext";

interface NhsoHospitalSrtDto {
  no: number;
  hCode: string;
  hName: string;
  province: string;
  bankName: string;
  bookBank: string;
  baseRateExcell: number;
  baseRateSub: number;
  enabledOp: string;
  enabledIp: string;
  opd: string;
  ipd: string;
}

export default function HospitalListPage() {
  const { fetchWithAuth } = useAuth();
  const [hospitals, setHospitals] = useState<NhsoHospitalSrtDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetchWithAuth("/api/nhso/hospital");
        if (!res.ok) {
          throw new Error("Failed to fetch hospitals");
        }
        const data = await res.json();
        setHospitals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHospitals();
  }, [fetchWithAuth]);

  const filteredHospitals = hospitals.filter((h) => {
    const term = searchTerm.toLowerCase();
    return (
      h.hCode?.toLowerCase().includes(term) ||
      h.hName?.toLowerCase().includes(term) ||
      h.province?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          โรงพยาบาลที่เข้าร่วมโครงการ (สปสช)
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="ค้นหาชื่อโรงพยาบาล..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
          <svg className="w-5 h-5 absolute right-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-gray-900">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[1000px]">
            <Table>
              <TableHeader className="border-b border-gray-200 dark:border-white/[0.05] bg-gray-100 dark:bg-gray-800">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100 w-44 whitespace-nowrap">
                    รหัส (HCODE)
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100">
                    ชื่อโรงพยาบาล
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100">
                    จังหวัด
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 font-semibold text-gray-800 text-start text-theme-xl dark:text-gray-100 whitespace-nowrap">
                    ประเภทการรักษา
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {loading ? (
                  <TableRow>
                    <td className="px-5 py-4 text-center text-gray-500" colSpan={5}>
                      กำลังโหลดข้อมูล...
                    </td>
                  </TableRow>
                ) : filteredHospitals.length === 0 ? (
                  <TableRow>
                    <td className="px-5 py-4 text-center text-gray-500" colSpan={5}>
                      ไม่พบข้อมูล
                    </td>
                  </TableRow>
                ) : (
                  filteredHospitals.map((hospital) => (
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
                        {hospital.enabledOp !== "Y" && hospital.enabledIp !== "Y" && (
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
    </div>
  );
}
