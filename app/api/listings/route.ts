import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { CreateListingPayload } from '@/types/listing';

export async function GET() {
  if (!supabase) {
    return NextResponse.json(
      { error: 'Database not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.' },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ listings: data });
}

export async function POST(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { error: 'Database not configured.' },
      { status: 503 }
    );
  }

  let body: CreateListingPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const title = (body.title ?? '').toString().trim();
  const description = (body.description ?? '').toString().trim();
  const price = Number(body.price);
  const status = body.status === 'draft' ? 'draft' : 'published';

  if (!title) return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
  if (!description) return NextResponse.json({ error: 'Description is required.' }, { status: 400 });
  if (isNaN(price) || price < 0) return NextResponse.json({ error: 'Price must be a non-negative number.' }, { status: 400 });

  const { data, error } = await supabase
    .from('listings')
    .insert([{ title, price, description, status }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ listing: data }, { status: 201 });
}
