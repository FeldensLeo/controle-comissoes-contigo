import { promises as fs } from "fs";
import path from "path";
import { createSeedStore, type DemoStore } from "@/lib/demo/seed";

/** Em Vercel o filesystem do projeto é read-only; usa /tmp. */
function getPaths() {
  const base =
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? path.join("/tmp", "contigo-data")
      : path.join(process.cwd(), ".data");
  return {
    dataDir: base,
    storePath: path.join(base, "demo-store.json"),
  };
}

export async function getStore(): Promise<DemoStore> {
  const { dataDir, storePath } = getPaths();
  await fs.mkdir(dataDir, { recursive: true });
  try {
    const raw = await fs.readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as DemoStore;
    if (!Array.isArray(parsed.users)) {
      parsed.users = [];
    }
    return parsed;
  } catch {
    const seed = createSeedStore();
    await saveStore(seed);
    return seed;
  }
}

export async function saveStore(store: DemoStore): Promise<void> {
  const { dataDir, storePath } = getPaths();
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

export async function resetStore(): Promise<DemoStore> {
  const seed = createSeedStore();
  await saveStore(seed);
  return seed;
}

export type { DemoStore };
