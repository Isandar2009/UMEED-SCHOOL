import { getSupabaseClient, isSupabaseConfigured } from './supabase';

const BUCKET_NAME = 'course-resources';
const DATABASE_NAME = 'umeed-resource-files';
const STORE_NAME = 'files';
const MAX_FILE_SIZE = 500 * 1024 * 1024;

const SUPABASE_PREFIX = 'supabase://';
const LOCAL_PREFIX = 'indexeddb://';
const MIME_TYPES_BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/mp4',
  mkv: 'video/x-matroska',
  ogg: 'video/ogg'
};

const openFileDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open local file storage.'));
  });

const withFileStore = async <T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
  const database = await openFileDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = operation(transaction.objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not access local file storage.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Could not save the file locally.'));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error('Local file storage was interrupted.'));
    };
  });
};

const getFilePath = (reference: string, prefix: string): string => {
  if (!reference.startsWith(prefix)) {
    throw new Error('The saved file reference is invalid.');
  }
  return decodeURIComponent(reference.slice(prefix.length));
};

export async function uploadResourceFile(file: File, groupId: string): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Files must be 500 MB or smaller.');
  }

  const fileId = crypto.randomUUID();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Could not connect to Supabase Storage.');
    }

    const path = `${groupId}/${fileId}-${safeName}`;
    const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, file, {
      contentType: MIME_TYPES_BY_EXTENSION[file.name.split('.').pop()?.toLowerCase() || ''] || file.type,
      upsert: false
    });
    if (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
    return `${SUPABASE_PREFIX}${encodeURIComponent(path)}`;
  }

  if (typeof indexedDB === 'undefined') {
    throw new Error('Local file uploads are not supported by this browser.');
  }

  await withFileStore('readwrite', store => store.put(file, fileId));
  return `${LOCAL_PREFIX}${fileId}`;
}

export async function resolveResourceFile(reference: string): Promise<string> {
  if (reference.startsWith(SUPABASE_PREFIX)) {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Connect to Supabase to access this uploaded file.');
    }

    const path = getFilePath(reference, SUPABASE_PREFIX);
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(path, 60 * 60);
    if (error) {
      throw new Error(`Could not access uploaded file: ${error.message}`);
    }
    return data.signedUrl;
  }

  if (reference.startsWith(LOCAL_PREFIX)) {
    if (typeof indexedDB === 'undefined') {
      throw new Error('Local file storage is not supported by this browser.');
    }
    const fileId = getFilePath(reference, LOCAL_PREFIX);
    const file = await withFileStore('readonly', store => store.get(fileId));
    if (!(file instanceof Blob)) {
      throw new Error('This file is no longer available in this browser.');
    }
    return URL.createObjectURL(file);
  }

  return reference;
}

export async function deleteResourceFile(reference: string): Promise<void> {
  if (reference.startsWith(SUPABASE_PREFIX)) {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Connect to Supabase to delete this uploaded file.');
    }

    const path = getFilePath(reference, SUPABASE_PREFIX);
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);
    if (error) {
      throw new Error(`Could not delete uploaded file: ${error.message}`);
    }
  } else if (reference.startsWith(LOCAL_PREFIX)) {
    if (typeof indexedDB === 'undefined') {
      throw new Error('Local file storage is not supported by this browser.');
    }
    const fileId = getFilePath(reference, LOCAL_PREFIX);
    await withFileStore('readwrite', store => store.delete(fileId));
  }
}
