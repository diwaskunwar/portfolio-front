import { lazy, Suspense } from 'react';
import { domAnimation, LazyMotion } from 'framer-motion';
import Index from './pages/Index';

const NotFound = lazy(() => import('./pages/NotFound'));

/* One page and a 404 do not need a router. */
const App = () => (
    <LazyMotion features={domAnimation} strict>
        {window.location.pathname === '/' || window.location.pathname === '/index.html' ? <Index /> : <Suspense fallback={null}><NotFound /></Suspense>}
    </LazyMotion>
);

export default App;
