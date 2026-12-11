import { db } from "@/lib/db";

export async function logAudit(params: {
  actorId?: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
}) {
  try {
    await db.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        actorName: params.actorName,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
      },
    });
  } catch (e) {
    console.error("[audit] failed to record log:", e);
  }
}
