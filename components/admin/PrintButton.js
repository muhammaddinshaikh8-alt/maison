"use client";
import { Printer } from "lucide-react";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn btn-primary !min-h-11"><Printer size={16} /> Print invoice</button>;
}
