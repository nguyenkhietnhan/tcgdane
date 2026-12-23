import { Suspense } from "react";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Notice({ searchParams }: { searchParams: SearchParams }) {
  const { verified, deleted } = await searchParams;
  if (deleted === "1") return <p role="status">Your account was deleted.</p>;
  if (verified !== "1") return null;
  return (
    <p role="status">Your email is verified. You can now save your collection.</p>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main style={{ padding: "2rem" }}>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <h1>{SITE_TITLE}</h1>
      <p>{SITE_DESCRIPTION}</p>
    </main>
  );
}
