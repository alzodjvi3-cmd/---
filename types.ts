
export enum BudgetLevel {
  ECONOMIC = 'ECONOMIC',
  DELUXE = 'DELUXE',
  LUXURY = 'LUXURY'
}

export enum Category {
  SIGHTS = 'SIGHTS',
  RESTAURANTS = 'RESTAURANTS',
  ENTERTAINMENT = 'ENTERTAINMENT',
  HOTELS = 'HOTELS'
}

export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface Place {
  id: string;
  regionId: string; // Added to strictly link to a region
  name: string;
  description: string;
  image: string;
  category: Category;
  budget: BudgetLevel;
  rating: number;
  location: string;
  priceRange?: string;
}

export interface Region {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  image: string;
  coordinates: { lat: number; lng: number };
  isHiddenGem?: boolean;
}

export interface User {
  email: string;
  isLoggedIn: boolean;
}
