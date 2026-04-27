import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { UpdateListingPayload } from '@/types/listing';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ listing: data });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  let body: UpdateListingPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const updates: UpdateListingPayload = {};

  if (body.title !== undefined) {
    const title = body.title.toString().trim();
    if (!title) return NextResponse.json({ error: 'Title cannot be empty.' }, { status: 400 });
    updates.title = title;
  }

  if (body.description !== undefined) {
    const description = body.description.toString().trim();
    if (!description) return NextResponse.json({ error: 'Description cannot be empty.' }, { status: 400 });
    updates.description = description;
  }

  if (body.price !== undefined) {
    const price = Number(body.price);
    if (isNaN(price) || price < 0) return NextResponse.json({ error: 'Price must be a non-negative number.' }, { status: 400 });
    updates.price = price;
  }

  if (body.status !== undefined) {
    updates.status = body.status === 'draft' ? 'draft' : 'published';
  }

  const { data, error } = await supabase
    .from('listings')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ listing: data });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('id', params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
