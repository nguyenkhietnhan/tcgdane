import { after, type NextRequest, NextResponse } from "next/server";
import { dailyRunner } from "@/lib/jobs-run/daily";
import type { RunState } from "@/lib/jobs-run/runner";
import { refusal } from "@/lib/jobs-run/secret";

// The daily price and rate run (SCRUM-146), started by .github/workflows/host-prices.yml. POST
// answers at once and the work goes on in this server; GET says how it went. The request's body and
// address are not read.

const NO_STORE = { "Cache-Control": "no-store" };

const refuse = (request: NextRequest) => {
  const status = refusal(request.headers.get("authorization"), process.env.JOB_TRIGGER_SECRET);
  return status ? new NextResponse(null, { status, headers: NO_STORE }) : null;
};

const answer = (state: RunState, status: number) => NextResponse.json(state, { status, headers: NO_STORE });

export async function GET(request: NextRequest) {
  return refuse(request) ?? answer(dailyRunner().state(), 200);
}

export async function POST(request: NextRequest) {
  const refused = refuse(request);
  if (refused) return refused;
  const runner = dailyRunner();
  const work = runner.start();
  if (!work) return answer(runner.state(), 409);
  after(work);
  return answer(runner.state(), 202);
}
