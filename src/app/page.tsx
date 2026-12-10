import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export default function Home() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>{SITE_TITLE}</h1>
      <p>{SITE_DESCRIPTION}</p>
    </main>
  );
}
