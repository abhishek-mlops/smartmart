/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';

let StorageClient: any = null;

async function getStorageClient() {
  if (!StorageClient) {
    try {
      const { Storage } = await import('@google-cloud/storage');
      StorageClient = new Storage();
      console.log('Google Cloud Storage SDK loaded.');
    } catch (err) {
      console.warn('Google Cloud Storage SDK is not installed or authenticated. Running in local mock GCS bucket mode.');
      StorageClient = null;
    }
  }
  return StorageClient;
}

export const BUCKET_NAME = 'smartmart-retail-uploads';
const LOCAL_BUCKET_DIR = path.join(process.cwd(), 'gcs_bucket_sim');

// Ensure local simulation directory exists
if (!fs.existsSync(LOCAL_BUCKET_DIR)) {
  fs.mkdirSync(LOCAL_BUCKET_DIR, { recursive: true });
}

export class GcsService {
  /**
   * Uploads a file (buffered or read from path) to GCS.
   * If GCP is unavailable, it saves to our local GCS simulation folder.
   */
  async uploadFile(filename: string, fileContent: string): Promise<{ success: boolean; uri: string; path: string }> {
    console.log(`[GCS Service] Initiating upload of '${filename}' to GCS bucket '${BUCKET_NAME}'...`);
    const storage = await getStorageClient();
    const mockPath = path.join(LOCAL_BUCKET_DIR, filename);

    // Write to local simulation regardless (as a cache/fallback)
    fs.writeFileSync(mockPath, fileContent, 'utf-8');

    if (storage) {
      try {
        const bucket = storage.bucket(BUCKET_NAME);
        // Ensure bucket exists or create it
        const [exists] = await bucket.exists();
        if (!exists) {
          await storage.createBucket(BUCKET_NAME);
        }
        await bucket.file(filename).save(fileContent);
        const uri = `gs://${BUCKET_NAME}/${filename}`;
        console.log(`[GCS Service] Production upload successful: ${uri}`);
        return { success: true, uri, path: mockPath };
      } catch (err) {
        console.error('Google Cloud Storage upload failed. Using local storage fallback.', err);
      }
    }

    const uri = `gs://${BUCKET_NAME}/${filename} (MOCK_URI)`;
    console.log(`[GCS Service] Saved file in local simulation: ${mockPath}`);
    return { success: true, uri, path: mockPath };
  }

  /**
   * Lists files in the upload bucket.
   */
  async listFiles(): Promise<Array<{ name: string; size: number; updated: string }>> {
    const storage = await getStorageClient();
    if (storage) {
      try {
        const [files] = await storage.bucket(BUCKET_NAME).getFiles();
        return files.map((f: any) => ({
          name: f.name,
          size: parseInt(f.metadata.size || '0'),
          updated: f.metadata.updated || new Date().toISOString()
        }));
      } catch (err) {
        console.error('Failed to list GCS files.', err);
      }
    }

    // Fallback to local bucket simulation
    const files = fs.readdirSync(LOCAL_BUCKET_DIR);
    return files.map((file) => {
      const stats = fs.statSync(path.join(LOCAL_BUCKET_DIR, file));
      return {
        name: file,
        size: stats.size,
        updated: stats.mtime.toISOString()
      };
    });
  }

  /**
   * Read file content from bucket
   */
  async getFileContent(filename: string): Promise<string | null> {
    const mockPath = path.join(LOCAL_BUCKET_DIR, filename);
    if (fs.existsSync(mockPath)) {
      return fs.readFileSync(mockPath, 'utf-8');
    }
    return null;
  }
}

export const gcsService = new GcsService();
