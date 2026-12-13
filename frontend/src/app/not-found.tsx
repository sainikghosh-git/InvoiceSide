import Link from 'next/link';
export default function Missing() {
  return (
    <main id="content" className="panel stack m-8">
      <h1>Page not found</h1>
      <Link className="textlink" href="/">
        Go home
      </Link>
    </main>
  );
}
