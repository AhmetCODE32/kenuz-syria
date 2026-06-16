import React from 'react';

interface SyriaFlagProps {
  className?: string;
}

const SyriaFlag: React.FC<SyriaFlagProps> = ({ className = "w-8 h-5" }) => {
  return (
    <svg 
      viewBox="0 0 640 320" 
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Top Stripe: Green */}
      <rect width="640" height="106.7" fill="#007A3D"/>
      {/* Middle Stripe: White */}
      <rect y="106.7" width="640" height="106.7" fill="#FFFFFF"/>
      {/* Bottom Stripe: Black */}
      <rect y="213.4" width="640" height="106.7" fill="#000000"/>
      
      {/* Three Red Stars */}
      <g transform="translate(320, 160) scale(0.8)">
        <path id="star" d="M0,-45 L13.2,-9.6 L50,-9.6 L20,12.2 L31.4,47.4 L0,25.8 L-31.4,47.4 L-20,12.2 L-50,-9.6 L-13.2,-9.6 Z" fill="#CE1126"/>
        <use href="#star" x="-160"/>
        <use href="#star" x="160"/>
      </g>
    </svg>
  );
};

export default SyriaFlag;
