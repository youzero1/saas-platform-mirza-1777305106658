export type ListingStatus = 'published' | 'draft';

export interface Listing {
  id: string;
  title: string;
  price: number;
  description: string;
  status: ListingStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateListingPayload {
  title: string;
  price: number;
  description: string;
  status: ListingStatus;
}

export interface UpdateListingPayload {
  title?: string;
  price?: number;
  description?: string;
  status?: ListingStatus;
}
