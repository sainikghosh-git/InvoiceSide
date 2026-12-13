import Navigation from '@/sections/navigation/App';
import Footer from '@/sections/footer-links-and-newsletter/App';
import Wordmark from '@/sections/laravel-wordmark/App';
import './market.css';
export default function Marketing({ children }: { children: React.ReactNode }) {
  return (
    <div className="market">
      <div className="navigation-root">
        <Navigation />
      </div>
      <main id="content">{children}</main>
      <div className="footer-links-and-newsletter-root">
        <Footer />
      </div>
      <div className="laravel-wordmark-root">
        <Wordmark />
      </div>
    </div>
  );
}
