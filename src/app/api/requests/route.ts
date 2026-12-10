import { NextResponse } from 'next/server';
import { z } from 'zod';
import { database } from '@/lib/mongodb.server';
import { contactSchema, organizationSchema, preferencesSchema } from '@/lib/form-validation';

export const runtime = 'nodejs';

const requestSchema = organizationSchema
  .merge(preferencesSchema)
  .merge(contactSchema)
  .extend({ source: z.literal('offer-form') });

export async function POST(request: Request) {
  try {
    const parsed = requestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Form bilgileri geçersiz.', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const form = requestSchema.omit({ consent: true }).parse(parsed.data);
    const now = new Date();
    const result = await (await database()).collection('requests').insertOne({
      ...form,
      status: 'Yeni',
      consentAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { id: result.insertedId.toString(), reference: result.insertedId.toString().slice(-8).toUpperCase() },
      { status: 201 },
    );
  } catch (error) {
    console.error('Offer request could not be created', error);
    return NextResponse.json(
      { error: 'Talebiniz kaydedilemedi. Lütfen tekrar deneyin.' },
      { status: 500 },
    );
  }
}
