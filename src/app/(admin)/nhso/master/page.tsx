"use client";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import { useAuth } from "@/context/AuthContext";

interface NhsoSrtMasterGroupDto {
  paymentPhase: string;
  hcode: string;
  hName: string;
  sPaidAmountTotal: string;
}

interface NhsoSrtMasterDto {
  paymentPhase: string;
  statementPhase: string;
  mtype: string;
  startDischarge: string;
  endDischarge: string;
  receiptNumber: string;
  hcode: string;
  hName: string;
  pid: string;
  hpid: string;
  fName: string;
  lName: string;
  subinsclAf: string;
  patientType: string;
  icd: string;
  icdName: string;
  sAmount: number;
  paidAmount: number;
  sReciept: number;
}

export default function MasterPaymentListPage() {
  const { fetchWithAuth, roles, username, isLoading } = useAuth();

  // Left Column State (Groups)
  const [groups, setGroups] = useState<NhsoSrtMasterGroupDto[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<{paymentPhase: string, hcode: string} | null>(null);

  // Right Column State (Details)
  const [details, setDetails] = useState<NhsoSrtMasterDto[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Fetch Group Bills — endpoint ต่างกันตาม role
  useEffect(() => {
    if (isLoading) return;

    const fetchGroups = async () => {
      try {
        let url: string;
        if (roles.includes("ROLE_ADMIN") || roles.includes("ROLE_USER")) {
          url = "/api/nhso/getGroupBill";
        } else {
          // ROLE_HOSPITAL: กรองตาม hcode ซึ่งใช้ username เป็น hcode
          const params = new URLSearchParams({ hcode: username ?? "" });
          url = `/api/nhso/getGroupBillByHcode?${params.toString()}`;
        }
        const res = await fetchWithAuth(url);
        if (!res.ok) throw new Error("Failed to fetch group bills");
        const data = await res.json();
        setGroups(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingGroups(false);
      }
    };

    fetchGroups();
  }, [fetchWithAuth, roles, username, isLoading]);

  // Fetch Details when an item is selected
  useEffect(() => {
    if (!selectedGroup) return;

    const fetchDetails = async () => {
      setLoadingDetails(true);
      try {
        const params = new URLSearchParams({
          paymentPhase: selectedGroup.paymentPhase,
          hcode: selectedGroup.hcode
        });
        const res = await fetchWithAuth(`/api/nhso/getBillDetailByHcode?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch bill details");
        const data = await res.json();
        setDetails(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDetails(false);
      }
    };

    fetchDetails();
  }, [selectedGroup, fetchWithAuth]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount || 0);
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          รายการการจ่ายเงิน (สปสช)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* === Left Column: Group Bills === */}
        <div className={`lg:col-span-1 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/5 dark:bg-gray-900 flex flex-col h-[calc(100vh-130px)] ${selectedGroup ? "hidden lg:flex" : "flex"}`}>
          <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-gray-800/50">
            <h2 className="font-semibold text-gray-800 dark:text-white/90">รายการรอบบิล (Statement Phase)</h2>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            {loadingGroups ? (
              <div className="p-4 text-center text-sm text-gray-500">กำลังโหลดข้อมูล...</div>
            ) : groups.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">ไม่พบข้อมูล</div>
            ) : (
              <div className="space-y-2">
                {groups.map((group, idx) => {
                  const isSelected = selectedGroup?.paymentPhase === group.paymentPhase && selectedGroup?.hcode === group.hcode;
                  return (
                    <div 
                      key={`${group.paymentPhase}-${group.hcode}-${idx}`}
                      onClick={() => setSelectedGroup({ paymentPhase: group.paymentPhase, hcode: group.hcode })}
                      className={`cursor-pointer p-4 rounded-lg border transition-all ${
                        isSelected 
                          ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10 shadow-sm" 
                          : "border-gray-100 dark:border-gray-800 hover:border-brand-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-gray-800 dark:text-white/90">{group.paymentPhase}</span>
                        <span className="text-xs font-medium text-brand-600 bg-brand-50 dark:bg-brand-500/20 px-2 py-0.5 rounded">ยอดรวม : { formatCurrency(Number(group.sPaidAmountTotal)) }</span>
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                        {group.hcode} : {group.hName}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* === Right Column: Details Data === */}
        <div className={`lg:col-span-2 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/5 dark:bg-gray-900 flex-col h-[calc(100vh-130px)] ${selectedGroup ? "flex" : "hidden lg:flex"}`}>
          <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setSelectedGroup(null)}
                className="lg:hidden shrink-0 flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                aria-label="กลับ"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M15.7071 4.29289C16.0976 4.68342 16.0976 5.31658 15.7071 5.70711L9.41421 12L15.7071 18.2929C16.0976 18.6834 16.0976 19.3166 15.7071 19.7071C15.3166 20.0976 14.6834 20.0976 14.2929 19.7071L7.29289 12.7071C6.90237 12.3166 6.90237 11.6834 7.29289 11.2929L14.2929 4.29289C14.6834 3.90237 15.3166 3.90237 15.7071 4.29289Z" fill="currentColor"/>
                </svg>
              </button>
              <h2 className="font-semibold text-gray-800 dark:text-white/90 truncate">
                รายละเอียดคิวจ่ายเงิน {selectedGroup ? `(${selectedGroup.paymentPhase})` : ""}
              </h2>
            </div>
            {selectedGroup && (
              <span className="text-sm text-gray-500 shrink-0">{details.length} รายการ</span>
            )}
          </div>
          <div className="overflow-y-auto flex-1">
            {!selectedGroup ? (
              <div className="flex h-full items-center justify-center p-8 text-gray-400">
                <p>กรุณาเลือกรายการทางด้านซ้ายเพื่อดูรายละเอียด</p>
              </div>
            ) : (
              <div className="w-full">
                <Table className="w-full table-fixed">
                  <TableHeader className="border-b border-gray-100 dark:border-white/5 sticky top-0 bg-white dark:bg-gray-900 z-10">
                    <TableRow>
                      <TableCell isHeader className="w-[25%] px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                        Payment Phase
                      </TableCell>
                      <TableCell isHeader className="w-[35%] px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                        ผู้ป่วย
                      </TableCell>
                      <TableCell isHeader className="w-[20%] px-5 py-3 font-medium text-gray-500 text-end text-theme-xs dark:text-gray-400">
                        ยอดเงินที่จ่าย
                      </TableCell>
                    </TableRow>
                  </TableHeader>

                  <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                    {loadingDetails ? (
                      <TableRow>
                        <td className="px-5 py-8 text-center text-gray-500" colSpan={4}>
                          กำลังโหลดข้อมูล...
                        </td>
                      </TableRow>
                    ) : details.length === 0 ? (
                      <TableRow>
                        <td className="px-5 py-8 text-center text-gray-500" colSpan={4}>
                          ไม่พบข้อมูลรายละเอียด
                        </td>
                      </TableRow>
                    ) : (
                      details.map((payment, index) => (
                        <TableRow key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-800 dark:text-white/90">
                            <div className="font-medium">{payment.paymentPhase}</div>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-500 dark:text-gray-400">
                            <div className="text-gray-800 dark:text-white">{payment.fName}&nbsp;&nbsp;&nbsp;{payment.lName}</div>
                            <div className="text-xs mt-1">HPID: {payment.hpid}</div>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-end text-theme-sm font-semibold text-green-600 dark:text-green-500 tabular-nums">
                            {formatCurrency(payment.paidAmount)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
