import { handleLocalApi, handleLocalBlob } from './lib/localStore';

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  return await handleLocalApi<T>(path, options);
}

export async function fetchAuthorizedBlob(path: string): Promise<Blob> {
  return await handleLocalBlob(path);
}

export async function triggerBlobDownload(path: string, filename: string): Promise<void> {
  const blob = await fetchAuthorizedBlob(path);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
