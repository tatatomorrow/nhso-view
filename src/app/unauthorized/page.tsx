import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ไม่มีสิทธิ์เข้าถึง",
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6 dark:bg-gray-900">
      <div className="mx-auto w-full max-w-md text-center">

        {/* Code */}
        <p className="text-8xl font-extrabold text-red-500">401</p>

        {/* Title */}
        <h1 className="mt-4 text-2xl font-bold text-gray-800 dark:text-white/90">
          ไม่มีสิทธิ์เข้าถึง
        </h1>

        {/* Description */}
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          คุณไม่มีสิทธิ์เข้าถึงหน้านี้
          <br />
          กรุณาติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์การเข้าใช้งาน
        </p>

        {/* Back button */}
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M15.7071 4.29289C16.0976 4.68342 16.0976 5.31658 15.7071 5.70711L9.41421 12L15.7071 18.2929C16.0976 18.6834 16.0976 19.3166 15.7071 19.7071C15.3166 20.0976 14.6834 20.0976 14.2929 19.7071L7.29289 12.7071C6.90237 12.3166 6.90237 11.6834 7.29289 11.2929L14.2929 4.29289C14.6834 3.90237 15.3166 3.90237 15.7071 4.29289Z" fill="currentColor"/>
          </svg>
          กลับหน้าหลัก
        </Link>
      </div>

      <p className="absolute bottom-6 text-sm text-gray-400 dark:text-gray-500">
        &copy; {new Date().getFullYear()} nhso-srt
      </p>
    </div>
  );
}
