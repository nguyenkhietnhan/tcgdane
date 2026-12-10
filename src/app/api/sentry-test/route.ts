import { connection } from "next/server";

// Temporary: proves that Sentry receives server errors. Remove after checking.
export async function GET() {
  await connection();
  throw new Error("SCRUM-16 test: server error");
}
