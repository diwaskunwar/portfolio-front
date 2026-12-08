import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Index from './pages/Index';

const NotFound = lazy(() => import('./pages/NotFound'));

const App = () => (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Index />} />
            <Route
                path="*"
                element={
                    <Suspense fallback={null}>
                        <NotFound />
                    </Suspense>
                }
            />
        </Routes>
        <Analytics />
    </BrowserRouter>
);

export default App;
