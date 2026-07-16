import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { foodData } from '../data/foodData';
import MobileFoodDetail from '../components/MobileFoodDetail';

const FoodDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const food = foodData.find(f => f.id === id);

  if (!food) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-4">Food not found</h2>
          <button onClick={() => navigate(-1)} className="px-6 py-2 bg-orange-500 text-white rounded-full">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <MobileFoodDetail food={food} />;
};

export default FoodDetail;
