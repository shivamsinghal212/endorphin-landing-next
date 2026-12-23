import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="lite flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="mb-3 text-4xl font-semibold tracking-tight">404</h1>
        <p className="mb-6 text-lg text-muted-foreground">Oops! Page not found</p>
        <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-[#121515] px-6 font-medium text-white">
          Return to Home
        </Link>
      </main>
      <Footer />
    </>
  );
}
