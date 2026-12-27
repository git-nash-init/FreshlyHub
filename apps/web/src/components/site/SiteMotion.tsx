'use client';

/**
 * Motion for the marketing pages, in one place so every page moves the same way.
 *
 * As a section scrolls into view its heading rises in, then the items of its list or table follow
 * one after another. Moving between pages brings the new page's title in. Nothing here hides content
 * that is already on screen when a page first loads, and readers who ask for reduced motion get none of it.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Parts of a page that look after their own motion, or should not move at all. */
const SKIP = '[data-journey], [data-no-motion], article, dialog, nav, form';

export function SiteMotion() {
  const pathname = usePathname();
  const firstPage = useRef(true);

  useGSAP(
    () => {
      const arrivedByLink = !firstPage.current;
      firstPage.current = false;
      const media = gsap.matchMedia();

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const main = document.getElementById('main');
        if (!main) return;
        const fold = window.innerHeight * 0.92;
        const eligible = (el: HTMLElement) => !el.closest(SKIP);
        const belowFold = (el: HTMLElement) => el.getBoundingClientRect().top > fold;

        const reveal = (targets: HTMLElement[], stagger: number) => {
          if (targets.length === 0) return;
          gsap.set(targets, { autoAlpha: 0, y: 24 });
          ScrollTrigger.batch(targets, {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger, overwrite: true, clearProps: 'all' }),
          });
        };

        // Headings and marked blocks, on their own.
        reveal(
          gsap.utils.toArray<HTMLElement>('h2, h3, [data-reveal]', main).filter((el) => eligible(el) && belowFold(el) && !el.closest('li, tr')),
          0.08,
        );
        // Items of lists and rows of tables, one after another. Lists inside list items move with their parent.
        reveal(
          gsap.utils.toArray<HTMLElement>('ul > li, ol > li, tbody > tr', main).filter((el) => eligible(el) && belowFold(el) && !el.parentElement?.closest('li, [data-reveal]')),
          0.06,
        );

        // A new page's title, when the reader arrived by a link. On a first load it is already painted, so it stays put.
        if (arrivedByLink) {
          const title = main.querySelector<HTMLElement>('h1');
          if (title && eligible(title)) {
            const lead = title.nextElementSibling instanceof HTMLElement ? [title, title.nextElementSibling] : [title];
            gsap.from(lead, { autoAlpha: 0, y: 20, duration: 0.6, ease: 'power3.out', stagger: 0.08, clearProps: 'all' });
          }
        }
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
