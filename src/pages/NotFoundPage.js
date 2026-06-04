import { Button } from 'primereact/button';
import React from 'react';
import { useNavigate } from 'react-router-dom';



const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-gray-800 p-6">
      <div className="text-center">
        <h1 className="text-7xl font-bold mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
        <p className="text-md text-gray-600 mb-6">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>
        <Button onClick={() => navigate('/')} className="px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow">
          Go Home
        </Button>
      </div>
    </div>
  );

};

export default NotFoundPage;