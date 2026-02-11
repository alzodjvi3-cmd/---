
import React from 'react';
import { Place } from '../types';

interface PlaceCardProps {
  place: Place;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place }) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={place.image} 
          alt={place.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
          <span className="text-yellow-500 font-bold">★</span>
          <span className="text-sm font-bold">{place.rating}</span>
        </div>
        <div className="absolute bottom-3 right-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
          {place.budget === 'ECONOMIC' ? 'اقتصادي' : place.budget === 'DELUXE' ? 'ديلوكس' : 'فاخر'}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold mb-2 group-hover:text-emerald-600 transition-colors">{place.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{place.description}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            {place.location}
          </div>
          <button className="text-emerald-600 font-bold hover:underline">عرض التفاصيل</button>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;
