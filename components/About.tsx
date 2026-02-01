
import React from 'react';
import { Target, Award, ShieldCheck, Heart } from 'lucide-react';

const About: React.FC = () => {
  const stats = [
    { icon: <Target className="w-6 h-6" />, title: 'Our Goal', text: 'To create island-best results through simplified physics conceptualization.' },
    { icon: <Award className="w-6 h-6" />, title: 'Excellence', text: 'Over 15 years of experience in producing the highest number of island ranks.' },
    { icon: <ShieldCheck className="w-6 h-6" />, title: 'Dedication', text: '24/7 student support through our elite digital coaching ecosystem.' },
    { icon: <Heart className="w-6 h-6" />, title: 'Passion', text: 'More than a class, we are a community of future engineers and doctors.' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-24">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
         <div className="space-y-8 text-center lg:text-left">
            <h2 className="text-6xl font-black text-slate-900 leading-tight">Master Physics with <br/><span className="text-blue-600">Niroshan Jayathunge</span></h2>
            <p className="text-xl text-slate-500 font-medium leading-relaxed">
              At ApiWada Physics, we believe that education is the most powerful weapon to change your future. 
              Our lessons are designed to turn complex physical theories into simple, easy-to-remember concepts.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-4">
               {stats.slice(0, 2).map((s, i) => (
                 <div key={i} className="space-y-2">
                    <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto lg:mx-0">{s.icon}</div>
                    <h4 className="font-black text-slate-800">{s.title}</h4>
                    <p className="text-sm text-slate-400 font-bold">{s.text}</p>
                 </div>
               ))}
            </div>
         </div>
         <div className="relative">
            <div className="absolute inset-0 bg-blue-600 rounded-[3rem] rotate-3 -z-10 opacity-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=1200" 
              alt="Classroom" 
              className="rounded-[3rem] shadow-2xl border-8 border-white"
            />
         </div>
      </section>

      <section className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-xl text-center space-y-8">
         <h3 className="text-3xl font-black text-slate-800">Our Mission Statement</h3>
         <p className="text-2xl text-slate-400 italic font-medium max-w-4xl mx-auto">
           "Our mission is to empower every student with the confidence to conquer physics, 
           regardless of their starting point. We build winners, not just students."
         </p>
      </section>
    </div>
  );
};

export default About;
