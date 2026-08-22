import React, { useMemo } from 'react';
import { RouterProvider } from '@tanstack/react-router';
import { getRouter } from './router';
import './styles.css';

export const App: React.FC = () => {
  const router = useMemo(() => getRouter(), []);
  return <RouterProvider router={router} />;
};

export default App;
