import { Link } from 'react-router-dom';

const NotFound = () => (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-ember">Scene missing</p>
        <h1 className="mt-6 text-[clamp(4rem,18vw,10rem)] font-medium leading-none tracking-[-0.04em] text-foreground">404</h1>
        <p className="mt-6 max-w-md text-lg text-muted-foreground">This page is not in the film.</p>
        <Link
            to="/"
            className="mt-10 rounded-full bg-foreground px-7 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
            Back to the start
        </Link>
    </main>
);

export default NotFound;
