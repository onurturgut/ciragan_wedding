import "server-only";
import { ObjectId } from "mongodb";
import { database } from "./mongodb.server";
import { paymentTotal, type JobRecord } from "./operations";

export function serializeJob(document: Record<string, unknown>): JobRecord {
  const payments = (
    (document.payments as Array<Record<string, unknown>>) || []
  ).map((payment) => ({
    ...payment,
    id: String(payment.id),
    createdAt: new Date(payment.createdAt as string | Date).toISOString(),
  }));
  const paidAmount = paymentTotal(
    payments as unknown as Array<{ kind: string; amount: number }>,
  );
  return {
    ...document,
    id: String(document._id),
    _id: undefined,
    payments,
    paidAmount,
    balance:
      Math.round(
        (Number(document.totalAmount) - paidAmount + Number.EPSILON) * 100,
      ) / 100,
    createdAt: new Date(document.createdAt as string | Date).toISOString(),
    updatedAt: new Date(document.updatedAt as string | Date).toISOString(),
  } as unknown as JobRecord;
}

export async function getJob(id: string) {
  if (!ObjectId.isValid(id)) return null;
  return (await database())
    .collection("jobs")
    .findOne({ _id: new ObjectId(id) });
}
