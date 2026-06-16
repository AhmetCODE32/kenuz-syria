import React from 'react';

const TurkeyFlag: React.FC<{ className?: string }> = ({ className = "w-8 h-5" }) => (
  <svg viewBox="0 0 1200 800" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="800" fill="#E30A17"/>
    <circle cx="425" cy="400" r="200" fill="#FFFFFF"/>
    <circle cx="475" cy="400" r="160" fill="#E30A17"/>
    <polygon points="580,400 664,427 632,342 700,400 632,458 664,373" fill="#FFFFFF" transform="rotate(-18 640 400)"/>
  </svg>
);

export default TurkeyFlag;
