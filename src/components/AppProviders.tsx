"use client";

import { Toaster } from "react-hot-toast";

export default function AppProviders() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 2500,
        style: {
          border: "1px solid #dbeafe",
          background: "#eff6ff",
          color: "#1e40af",
        },
      }}
    />
  );
}
