import { NextResponse } from "next/server";
import {
  getJobsSetupProblems,
  isSameOrigin,
  isVaultAuthenticated,
} from "@/lib/vaultAuth";
import { readJobs, updateJobs } from "@/lib/jobsStore";
import {
  Job,
  JobUpdate,
  MAX_JOBS,
  applyUpdates,
  mergeImport,
  parseJob,
  parseUpdate,
} from "@/lib/jobs";

const MAX_UPDATES = 200;

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Dicek di setiap request, sebelum data disentuh. */
async function deny(request: Request, write: boolean) {
  const authed = await isVaultAuthenticated();
  if (write && !isSameOrigin(request)) {
    return reply({ error: "Permintaan ditolak." }, 403);
  }
  const problems = getJobsSetupProblems();
  if (problems.length > 0) {
    return reply(
      {
        error: "Halaman ini dikunci sampai pengaturan keamanannya lengkap.",
        setup: problems,
      },
      503
    );
  }
  if (!authed) return reply({ error: "Masukkan PIN dulu." }, 401);
  return null;
}

async function readList(request: Request, field: string, max: number) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const list = body?.[field];
  return Array.isArray(list) && list.length > 0 && list.length <= max
    ? (list as unknown[])
    : null;
}

export async function GET(request: Request) {
  const denied = await deny(request, false);
  if (denied) return denied;
  try {
    return reply(await readJobs());
  } catch (err) {
    console.error("[jobs GET]", err);
    return reply({ error: "Gagal membaca data lowongan." }, 500);
  }
}

export async function PATCH(request: Request) {
  const denied = await deny(request, true);
  if (denied) return denied;

  const list = await readList(request, "updates", MAX_UPDATES);
  const updates = list?.map(parseUpdate) ?? [];
  if (!list || updates.some((u) => u === null)) {
    return reply({ error: "Perubahan tidak valid." }, 400);
  }
  try {
    const { savedAt } = await updateJobs((current) => ({
      jobs: applyUpdates(current, updates as JobUpdate[]),
      result: null,
    }));
    return reply({ savedAt });
  } catch (err) {
    console.error("[jobs PATCH]", err);
    return reply({ error: "Gagal menyimpan perubahan." }, 500);
  }
}

export async function POST(request: Request) {
  const denied = await deny(request, true);
  if (denied) return denied;

  const list = await readList(request, "jobs", MAX_JOBS);
  const incoming = (list ?? [])
    .map(parseJob)
    .filter((j): j is Job => j !== null);
  if (incoming.length === 0) {
    return reply({ error: "Tidak ada lowongan yang bisa diimpor." }, 400);
  }
  try {
    const { jobs, savedAt, result } = await updateJobs((current) => {
      const { jobs, added, updated } = mergeImport(current, incoming);
      if (jobs.length > MAX_JOBS) throw new Error("Melebihi batas lowongan.");
      return { jobs, result: { added, updated } };
    });
    return reply({ jobs, savedAt, ...result });
  } catch (err) {
    console.error("[jobs POST]", err);
    return reply({ error: "Gagal mengimpor lowongan." }, 500);
  }
}
