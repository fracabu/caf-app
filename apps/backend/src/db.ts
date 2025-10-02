import fs from 'fs/promises';
import path from 'path';
import { createHash } from 'crypto';

const DATA_BASE = process.env.DATA_BASE || './data';

// Simple mutex for file locking
const locks = new Map<string, Promise<void>>();

async function acquireLock(key: string): Promise<() => void> {
  while (locks.has(key)) {
    await locks.get(key);
  }

  let releaseFn: () => void;
  const promise = new Promise<void>((resolve) => {
    releaseFn = resolve;
  });

  locks.set(key, promise);

  return () => {
    locks.delete(key);
    releaseFn!();
  };
}

export async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_BASE, { recursive: true });
}

export async function readJSON<T>(filename: string): Promise<T> {
  const filePath = path.join(DATA_BASE, filename);
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return [] as T;
    }
    throw error;
  }
}

export async function writeJSON<T>(filename: string, data: T): Promise<void> {
  const release = await acquireLock(filename);
  try {
    const filePath = path.join(DATA_BASE, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } finally {
    release();
  }
}

export async function ensureStorageDir(subPath: string): Promise<string> {
  const STORAGE_BASE = process.env.STORAGE_BASE || './storage';
  const fullPath = path.join(STORAGE_BASE, subPath);
  await fs.mkdir(fullPath, { recursive: true });
  return fullPath;
}

export async function calculateSHA256(filePath: string): Promise<string> {
  const buffer = await fs.readFile(filePath);
  return createHash('sha256').update(buffer).digest('hex');
}

export async function getFileSize(filePath: string): Promise<number> {
  const stats = await fs.stat(filePath);
  return stats.size;
}
