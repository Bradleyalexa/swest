import type { Metadata } from "next";
import { JobsClient } from "./JobsClient";

export const metadata: Metadata = {
  title: "Job Tracker — SWEST",
  description: "Halaman pribadi.",
  robots: { index: false, follow: false },
};

// Halaman ini tidak memuat data apa pun. Data hanya datang dari /api/jobs
// setelah sesi PIN diverifikasi di server.
export default function JobsPage() {
  return <JobsClient />;
}
