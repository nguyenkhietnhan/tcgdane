import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = (file: string) =>
  readFileSync(path.join(__dirname, "..", "..", "..", file), "utf8").replace(/\r\n/g, "\n");

describe("local environment (SCRUM-122)", () => {
  it("runs PostgreSQL 16 and a mail inbox on loopback ports only", () => {
    const compose = root("docker-compose.yml");
    expect(compose).toMatch(/build: \.\/db\/docker\n/);
    expect(root("db/docker/Dockerfile")).toMatch(/^FROM postgres:16$/m);
    expect(compose).toMatch(/image: axllent\/mailpit:/);
    expect(compose.match(/healthcheck:/g)).toHaveLength(2);
    const ports = compose.split("\n").filter((line) => /^\s*- "[^"]*:\d+"$/.test(line));
    expect(ports).toHaveLength(3);
    for (const port of ports) expect(port).toContain('"127.0.0.1:');
  });

  it("has the database scripts", () => {
    const { scripts } = JSON.parse(root("package.json"));
    expect(scripts["db:up"]).toBe("docker compose up -d --wait");
    expect(scripts["db:down"]).toBe("docker compose down");
    expect(scripts["db:reset"]).toBe(
      "docker compose down --volumes && docker compose up -d --wait && npm run db:migrate -w @tcgdane/web -- --local",
    );
    expect(scripts["db:migrate"]).toBe("npm run db:migrate -w @tcgdane/web");
    expect(scripts["db:test"]).toBe("npm run db:test -w @tcgdane/web");
    expect(scripts["db:psql"]).toBe("docker compose exec db psql -U postgres -d tcgdane");
  });

  it("names the local-first settings without values", () => {
    const lines = root("apps/web/.env.example").split("\n");
    const names = [
      "DATABASE_URL",
      "APP_URL",
      "AUTH_URL",
      "BETTER_AUTH_SECRET",
      "GOOGLE_CLIENT_ID",
      "GOOGLE_CLIENT_SECRET",
      "MAIL_HOST",
      "MAIL_PORT",
      "MAIL_USER",
      "MAIL_PASSWORD",
      "MAIL_FROM",
      "STORAGE_MODE",
      "STORAGE_URL",
    ];
    for (const name of names) expect(lines).toContain(`${name}=`);
  });
});
