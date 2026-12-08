import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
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
        {/* Real-visitor load timings, reported to the Vercel dashboard. Served
            from this origin in production, so the CSP needs no extra host. */}
        <SpeedInsights />
    </BrowserRouter>
);

export default App;
