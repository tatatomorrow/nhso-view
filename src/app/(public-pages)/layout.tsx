import { ThemeProvider } from "@/context/ThemeContext";
import React from "react";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">{children}</div>
    </ThemeProvider>
  );
}
