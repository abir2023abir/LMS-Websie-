import fs from 'fs';
import { dataPath } from '@/lib/data-dir';
import { defineCollection } from '@/lib/records';
import { getOffer, type ServiceOffer } from '@/lib/service-catalog';

export type RequestStatus = 'new' | 'progress' | 'done';
export type RequestMessage = { id: string; from: 'customer' | 'admin'; text: string; at: string };

export type ServiceRequest = {
  id: string;
  planId: string;
  planName: string;
  price: number;
  period: ServiceOffer['period'];
  name: string;
  phone: string;
  email: string;
  message: string;
  status: RequestStatus;
  thread: RequestMessage[];
  createdAt: string;
};

// Requests live in kv-store (Supabase app_kv on Vercel, a local file in development).
const KEY = 'service-requests';
// Older local installs kept requests in data/service-requests.json; read it once as a starting point.
const LEGACY_FILE = dataPath('service-requests.json');

function readLegacyFile(): ServiceRequest[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(LEGACY_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const requests = defineCollection<ServiceRequest>({
  name: 'service-requests', blobKey: KEY, order: 'newest-first',
  legacy: async () => readLegacyFile(),
});

const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function asStatus(value: unknown): RequestStatus {
  return value === 'progress' || value === 'done' ? value : 'new';
}

function normalizeRequest(item: ServiceRequest): ServiceRequest {
  const thread = item.thread?.length
    ? item.thread
    : [{ id: `${item.id}-opening`, from: 'customer' as const, text: item.message || '', at: item.createdAt }];
  return { ...item, status: asStatus(item.status), thread };
}

export async function createServiceRequest(input: {
  planId: string;
  billing?: 'month' | 'year' | 'once';
  name: string;
  phone: string;
  email: string;
  message: string;
}): Promise<ServiceRequest> {
  const offer = getOffer(input.planId);
  if (!offer) {
    throw new Error('Unknown service');
  }

  const billing = offer.period === 'once' ? 'once' : input.billing === 'year' ? 'year' : 'month';
  const price = billing === 'year' ? Math.round(offer.price * 12 * 0.8) : offer.price;

  const createdAt = new Date().toISOString();
  const message = input.message.trim();
  const record: ServiceRequest = {
    id: newId('req'),
    planId: offer.id,
    planName: offer.name,
    price,
    period: billing,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    message,
    status: 'new',
    thread: [{ id: newId('msg'), from: 'customer', text: message, at: createdAt }],
    createdAt,
  };

  await requests.put(record);
  return record;
}

export async function listServiceRequests(): Promise<ServiceRequest[]> {
  return (await requests.list())
    .map((item) => normalizeRequest(item))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getServiceRequest(id: string) {
  const item = await requests.get(id);
  return item ? normalizeRequest(item) : null;
}

export async function updateServiceRequest(
  id: string,
  patch: Partial<Pick<ServiceRequest, 'name' | 'phone' | 'email' | 'message' | 'status'>>
) {
  const next = await requests.update(id, (current) => {
    if (!current) return undefined;
    const item = normalizeRequest(current);
    const clean = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
    const changed = { ...item, ...clean } as ServiceRequest;
    if (typeof patch.message === 'string' && changed.thread[0]?.from === 'customer') {
      changed.thread = [{ ...changed.thread[0], text: patch.message }, ...changed.thread.slice(1)];
    }
    return changed;
  });
  if (!next) throw new Error('Request not found.');
  return normalizeRequest(next);
}

export async function replyToServiceRequest(id: string, from: 'admin' | 'customer', text: string, email?: string) {
  const clean = text.trim();
  if (!clean) throw new Error('Write a message first.');
  const message: RequestMessage = { id: newId('msg'), from, text: clean, at: new Date().toISOString() };
  const next = await requests.update(id, (saved) => {
    if (!saved) throw new Error('Request not found.');
    const current = normalizeRequest(saved);
    if (from === 'customer' && email && current.email.toLowerCase() !== email.trim().toLowerCase()) {
      throw new Error('This request belongs to another email.');
    }
    const status: RequestStatus = from === 'admin' && current.status === 'new' ? 'progress' : current.status;
    return { ...current, status, thread: [...current.thread, message] };
  });
  return next!;
}

export async function deleteServiceRequest(id: string) {
  await requests.remove(id);
}
