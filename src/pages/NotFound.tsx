import { Link } from 'react-router-dom';

const NotFound = () => (
    <main className="shell flex min-h-[100svh] flex-col items-start justify-center">
        <h1 className="title">There is no page here</h1>
        <p className="mt-5 text-lg text-soft">The address may be mistyped, or the page was removed.</p>
        <Link to="/" className="button button-solid mt-8">Go to the résumé</Link>
    </main>
);

export default NotFound;
