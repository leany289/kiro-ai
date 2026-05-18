"use client";
import { Toaster as HotToaster } from "react-hot-toast";

export default function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        style: {
          background: "#0f1326",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.08)"
        }
      }}
    />
  );
}
