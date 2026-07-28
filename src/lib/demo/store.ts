import { promises as fs } from "fs";
import path from "path";
import { createSeedStore, type DemoStore } from "@/lib/demo/seed";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "demo-store.json");

export async function getStore(): Promise<DemoStore> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    return JSON.parse(raw) as DemoStore;
  } catch {
    const seed = createSeedStore();
    await saveStore(seed);
    return seed;
  }
}

export async function saveStore(store: DemoStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function resetStore(): Promise<DemoStore> {
  const seed = createSeedStore();
  await saveStore(seed);
  return seed;
}

export type { DemoStore };
