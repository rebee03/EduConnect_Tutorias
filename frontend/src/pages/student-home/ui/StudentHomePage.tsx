import React from 'react';

export const StudentHomePage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel del Estudiante</h1>
        <p className="text-gray-600">Bienvenido a tu panel principal. Aquí podrás ver tus clases y buscar tutores.</p>
      </div>
    </div>
  );
};
