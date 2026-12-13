'use client';
import { useEffect } from 'react';
export default function Reveal() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.remove('waiting');
            observer.unobserve(target);
          }
        }),
      { rootMargin: '0px 0px 80px' },
    );
    const elements = document.querySelectorAll('.market [data-reveal]');
    elements.forEach((el) => {
      if (!reduce.matches && el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('waiting');
        observer.observe(el);
      }
    });
    return () => {
      observer.disconnect();
      elements.forEach((el) => el.classList.remove('waiting'));
    };
  }, []);
  return null;
}
