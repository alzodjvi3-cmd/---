
import React from 'react';
import { Place, Theme } from '../types';

interface PlaceCardProps {
  place: Place;
  theme: Theme;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, theme }) => {
  return (
    <div className={`group relative rounded-[3rem] overflow-hidden transition-all duration-700 border-2 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:border-emerald-600/50 shadow-[0_20px_50px_rgba(0,0,0,0.3)]' : 'bg-white border-white hover:border-emerald-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)]'}`}>
      <div className="relative h-64 overflow-hidden">
        <img 
          src={place.image} 
          alt={place.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        <div className="absolute top-5 left-5 bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl flex items-center gap-2 shadow-2xl border border-white/20">
          <span className="text-yellow-400 text-sm">★</span>
          <span className="text-white text-xs font-black">{place.rating}</span>
        </div>
        
        <div className="absolute bottom-5 right-5 bg-emerald-600 text-white px-5 py-2 rounded-full text-[10px] font-black shadow-2xl uppercase tracking-[0.2em] border border-white/20">
          {place.budget}
        </div>
      </div>
      
      <div className="p-8">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-2xl font-black group-hover:text-emerald-500 transition-colors duration-300 leading-tight">{place.name}</h3>
          <div className="flex gap-0.5">
            {[1, 2, 3].map(i => (
              <span key={i} className={`text-sm ${i <= (place.budget === 'ECONOMIC' ? 1 : place.budget === 'DELUXE' ? 2 : 3) ? 'text-emerald-500' : 'text-slate-300'} font-black`}>$</span>
            ))}
          </div>
        </div>
        
        <p className={`text-sm mb-8 line-clamp-2 leading-relaxed opacity-60 font-medium`}>{place.description}</p>
        
        <div className="flex items-center justify-between border-t pt-6 border-white/10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-50'}`}>📍</div>
            <div className="flex flex-col">
              <span className="text-[9px] font-black opacity-40 uppercase tracking-widest">Location</span>
              <span className="text-xs font-bold">{place.location}</span>
            </div>
          </div>
          <button className="bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs shadow-xl shadow-emerald-600/20 hover:scale-105 active:scale-95 transition-all">
            استكشف أكثر
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;
