'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="panel stack m-8" id="content">
      <h1>Couldn’t display this page.</h1>
      <button onClick={reset} className="textlink">
        Try again
      </button>
    </main>
  );
}
