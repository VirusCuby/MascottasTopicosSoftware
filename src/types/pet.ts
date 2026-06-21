export interface PetImage {
  id: number;
  imageUrl: string;
  isMain: boolean;
}

export interface PetLocation {
  district: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface PetOwner {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
}

export interface Pet {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  status: string;
  description?: string | null;
  images: PetImage[];
  location?: PetLocation | null;
  user?: PetOwner;
}
