
import React from 'react';
import { ImageIcon, ZoomIn } from 'lucide-react';

const Gallery: React.FC<{ images: string[] }> = ({ images }) => {
  if (images.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center space-y-6">
        <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-slate-400">
           <ImageIcon className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Gallery Coming Soon</h2>
        <p className="text-slate-500 font-medium">We are currently curating our success stories and event photos.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-slate-900 tracking-tight">Success <span className="text-blue-600">Moments</span></h2>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">A glimpse into our classroom & success</p>
      </div>

      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {images.map((img, i) => (
          <div key={i} className="relative group rounded-[2.5rem] overflow-hidden shadow-lg border border-white">
            <img 
              src={img} 
              alt={`Gallery ${i}`} 
              className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/40 backdrop-blur-sm transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
               <ZoomIn className="text-white w-10 h-10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
