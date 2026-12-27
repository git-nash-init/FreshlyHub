'use client';

/**
 * The top of the home page: one order followed from the market to a doorstep.
 *
 * A tall section holds a stage that stays in view while the reader scrolls. GSAP's ScrollTrigger turns
 * the scroll position into a number from 0 to 1; that number moves the 3D scene (scene.ts) and brings
 * each caption in and out. Readers who ask for reduced motion, and browsers without WebGL, get the
 * ordinary page sections passed in as `fallback`.
 */
import { useGSAP } from '@gsap/react';
import { ButtonLink } from '@freshlyhub/ui-web';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { CONTAINER, H1, H2, LEAD, TEXT_LINK, cx } from '@/components/site/ui';
import { CHAPTERS, rideProgress } from './chapters';
import type { JourneyScene, JourneyTheme } from './scene';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface JourneyAisle {
  id: string;
  name: string;
  blurb: string;
  count: number;
  images: string[];
}

export interface JourneyProps {
  heroImages: string[];
  aisles: JourneyAisle[];
  orderImages: string[];
  fastest: number;
  slowest: number;
  areaCount: number;
  ride: { store: string; area: string; minutes: number };
  /** The plain version of this part of the page, for reduced motion and for browsers without WebGL. */
  fallback: ReactNode;
}

const CARD = 'col-start-1 row-start-1 self-end pointer-events-auto invisible w-full rounded-lg border border-hairline bg-canvas p-5 opacity-0 shadow-float sm:max-w-[420px] sm:p-6';
const STEP = 'text-caption text-muted';

function readTheme(): JourneyTheme {
  const style = getComputedStyle(document.documentElement);
  const value = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  const canvas = value('--fh-canvas', '#ffffff');
  // Dark when the page background is dark, however the theme was chosen.
  const hex = canvas.replace('#', '');
  const light = hex.length >= 6 ? parseInt(hex.slice(0, 2), 16) + parseInt(hex.slice(2, 4), 16) + parseInt(hex.slice(4, 6), 16) : 765;
  return { canvas, soft: value('--fh-surface-soft', '#f6f7f6'), hairline: value('--fh-hairline', '#dfe2df'), primary: value('--fh-primary', '#0c8346'), dark: light < 300 };
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function Journey({ heroImages, aisles, orderImages, fastest, slowest, areaCount, ride, fallback }: JourneyProps) {
  const [mode, setMode] = useState<'3d' | 'static'>('3d');
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minutesRef = useRef<HTMLParagraphElement>(null);
  const sceneRef = useRef<JourneyScene | null>(null);
  const progressRef = useRef(0);

  const aisleSpan = (CHAPTERS.aislesEnd - CHAPTERS.heroEnd) / Math.max(1, aisles.length);
  const stops = [
    { label: 'Market', at: 0 },
    { label: 'Aisles', at: CHAPTERS.heroEnd },
    { label: 'Packed', at: CHAPTERS.aislesEnd },
    { label: 'On the way', at: CHAPTERS.rideStart },
    { label: 'At your door', at: CHAPTERS.rideEnd + 0.015 },
  ];

  // Decide before the first paint whether this reader gets the moving version.
  useIsomorphicLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL()) setMode('static');
  }, []);

  // The 3D scene: loaded on its own so three.js is not part of the page's first download.
  useEffect(() => {
    if (mode !== '3d') return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!canvas || !stage || !section) return;
    let cancelled = false;
    let scene: JourneyScene | null = null;
    let intro: gsap.core.Tween | undefined;
    const cleanups: (() => void)[] = [];

    void import('./scene')
      .then(({ JourneyScene: Scene }) => {
        if (cancelled) return;
        const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
        scene = new Scene(canvas, { hero: heroImages, aisles: aisles.map((a) => a.images), order: orderImages }, readTheme(), { mobile });
        sceneRef.current = scene;
        scene.setProgress(progressRef.current);
        scene.setSize(stage.clientWidth, stage.clientHeight);

        const resize = new ResizeObserver(() => scene?.setSize(stage.clientWidth, stage.clientHeight));
        resize.observe(stage);
        // Draw only while the journey is on screen.
        const watch = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? scene?.start() : scene?.stop()));
        watch.observe(section);
        const retheme = () => scene?.setTheme(readTheme());
        const attributes = new MutationObserver(retheme);
        attributes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
        const scheme = window.matchMedia('(prefers-color-scheme: dark)');
        scheme.addEventListener('change', retheme);
        cleanups.push(() => resize.disconnect(), () => watch.disconnect(), () => attributes.disconnect(), () => scheme.removeEventListener('change', retheme));

        // The opening: photos arrive from deep in the scene. Skipped when the reader is already part-way down.
        if (progressRef.current > 0.04) {
          scene.setIntro(1);
        } else {
          const state = { v: 0 };
          intro = gsap.to(state, { v: 1, duration: 2, ease: 'power2.out', onUpdate: () => scene?.setIntro(state.v) });
        }
      })
      .catch(() => {
        if (!cancelled) setMode('static');
      });

    return () => {
      cancelled = true;
      intro?.kill();
      for (const cleanup of cleanups) cleanup();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [mode, heroImages, aisles, orderImages]);

  // The scroll: one timeline, scrubbed by the scroll position.
  useGSAP(
    () => {
      if (mode !== '3d') return;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;
      const q = gsap.utils.selector(section);

      gsap.from(q('[data-hero] > *'), { y: 28, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' });
      gsap.fromTo(q('[data-cue-line]'), { yPercent: -100 }, { yPercent: 100, duration: 1.6, ease: 'power1.inOut', repeat: -1 });

      const fill = q('[data-rail-fill]');
      const bar = q('[data-bar-fill]');
      const stopEls = q('[data-stop]');
      let activeStop = -1;
      let minutesText = '';

      const apply = (p: number) => {
        progressRef.current = p;
        sceneRef.current?.setProgress(p);
        gsap.set(fill, { scaleY: p });
        gsap.set(bar, { scaleX: p });
        let index = 0;
        stops.forEach((stop, i) => {
          if (p >= stop.at - 0.004) index = i;
        });
        if (index !== activeStop) {
          activeStop = index;
          stopEls.forEach((el, i) => el.toggleAttribute('data-active', i === index));
        }
        const r = rideProgress(p);
        const left = Math.ceil((1 - r) * ride.minutes);
        const text = r >= 0.999 ? 'At the door' : `${left} min away`;
        if (text !== minutesText && minutesRef.current) {
          minutesText = text;
          minutesRef.current.textContent = text;
        }
      };

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate() {
          apply(timeline.progress());
        },
        scrollTrigger: {
          trigger: section,
          // The stage sits below the sticky header, so the journey starts when the section reaches it.
          start: () => `top ${parseFloat(getComputedStyle(stage).top) || 0}px`,
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      // A full-length tween pins the timeline's length to 1, so the positions below are shares of the scroll.
      timeline.to({}, { duration: 1 }, 0);

      const show = (target: Element | Element[], from: number, to: number | null) => {
        timeline.fromTo(target, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.022, ease: 'power2.out', immediateRender: false }, from);
        if (to !== null) timeline.to(target, { autoAlpha: 0, y: -24, duration: 0.018, ease: 'power2.in' }, to - 0.018);
      };

      timeline.to(q('[data-cue]'), { autoAlpha: 0, duration: 0.02 }, 0.008);
      timeline.to(q('[data-hero]'), { autoAlpha: 0, y: -48, duration: 0.05, ease: 'power1.in' }, 0.03);
      q('[data-aisle]').forEach((card, i) => {
        const from = CHAPTERS.heroEnd + i * aisleSpan;
        show(card, from + 0.004, from + aisleSpan - 0.002);
      });
      show(q('[data-pack]'), CHAPTERS.aislesEnd + 0.012, CHAPTERS.packEnd + 0.012);
      show(q('[data-ride]'), CHAPTERS.rideStart - 0.012, CHAPTERS.rideEnd + 0.012);
      show(q('[data-door]'), CHAPTERS.rideEnd + 0.018, null);

      apply(0);
    },
    { scope: sectionRef, dependencies: [mode] },
  );

  if (mode === 'static') return <>{fallback}</>;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    sceneRef.current?.setPointer(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
  };

  const jumpTo = (at: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(stageRef.current ?? section).top) || 0);
    const length = section.offsetHeight - window.innerHeight + (parseFloat(getComputedStyle(stageRef.current ?? section).top) || 0);
    window.scrollTo({ top: top + (at + 0.03) * length, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} data-journey aria-label="One order, followed from the market to a doorstep" className="relative h-[560svh] lg:h-[640svh]">
      <div ref={stageRef} onPointerMove={onPointerMove} className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden lg:top-[72px] lg:h-[calc(100svh-72px)]">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />

        {/* How far through the journey: a bar on phones, the route with its stops on larger screens */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-hairline lg:hidden">
          <div data-bar-fill className="h-full origin-left scale-x-0 bg-primary" />
        </div>
        <nav aria-label="Parts of the journey" className="absolute right-6 top-1/2 z-10 -translate-y-1/2 rounded-lg border border-hairline bg-canvas py-1 pl-4 pr-3 shadow-float max-lg:hidden xl:right-10">
          <ol className="relative flex flex-col gap-1">
            <li aria-hidden="true" className="absolute bottom-[22px] right-[5px] top-[22px] w-[2px] bg-hairline">
              <span data-rail-fill className="block size-full origin-top scale-y-0 bg-primary" />
            </li>
            {stops.map((stop) => (
              <li key={stop.label}>
                <button
                  type="button"
                  data-stop
                  onClick={() => jumpTo(stop.at)}
                  className="group relative flex h-11 w-full items-center justify-end gap-3 rounded-sm pr-0 text-caption text-muted transition-colors hover:text-ink data-[active]:font-semibold data-[active]:text-ink"
                >
                  <span>{stop.label}</span>
                  <span className="relative z-10 size-3 rounded-full border-2 border-border-strong bg-canvas transition-colors group-data-[active]:border-primary group-data-[active]:bg-primary" />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* The promise */}
        <div className={cx(CONTAINER, 'pointer-events-none absolute inset-0 flex items-center')}>
          <div data-hero className="pointer-events-auto relative max-w-[600px]">
            <div aria-hidden="true" className="absolute -inset-x-10 -inset-y-12 -z-10 bg-[radial-gradient(closest-side,var(--fh-canvas)_62%,transparent)]" />
            <h1 className={H1}>
              Groceries at your door in {fastest} to {slowest} minutes
            </h1>
            <p className={cx(LEAD, 'mt-4 max-w-[48ch]')}>
              <span className="max-sm:hidden">That is the range across the {areaCount} areas of Guwahati we deliver to. </span>
              Scroll to follow one order: through the aisles, into the bag and across the city to a doorstep.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/shop" size="lg" className="max-sm:w-full">
                Start shopping
              </ButtonLink>
              <Link href="#coverage" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
                Check the time to your area
              </Link>
            </div>
          </div>
        </div>
        <div data-cue aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-2">
          <span className="rounded-full bg-canvas px-3 py-1.5 text-caption text-body shadow-float">Scroll to follow an order</span>
          <span className="block h-8 w-[2px] overflow-hidden rounded-full bg-hairline">
            <span data-cue-line className="block size-full bg-primary" />
          </span>
        </div>

        {/* Captions: one at a time, in the same corner */}
        <div className={cx(CONTAINER, 'pointer-events-none absolute inset-x-0 bottom-0 grid pb-4 sm:pb-8 lg:pb-10')}>
          {aisles.map((aisle, i) => (
            <div key={aisle.id} data-aisle className={CARD}>
              <p className={STEP}>
                Aisle {i + 1} of {aisles.length}
              </p>
              <h2 className={cx(H2, 'mt-1')}>{aisle.name}</h2>
              <p className="mt-2 text-body-md text-body">
                {aisle.blurb}. {aisle.count} items in this aisle today.
              </p>
              <ButtonLink href={`/category/${aisle.id}`} variant="secondary" size="md" className="mt-4">
                Shop {aisle.name.toLowerCase()}
              </ButtonLink>
            </div>
          ))}

          <div data-pack className={CARD}>
            <p className={STEP}>Packed</p>
            <h2 className={cx(H2, 'mt-1')}>Packed a few streets away</h2>
            <p className="mt-2 text-body-md text-body">
              There is no warehouse on the edge of town. Your order is packed at the closest hub, and fish is cleaned and cut after you order, not before.
            </p>
          </div>

          <div data-ride className={CARD}>
            <p className={STEP}>On the way</p>
            <p ref={minutesRef} className="tabular mt-1 text-[40px] font-bold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[48px]">
              {ride.minutes} min away
            </p>
            <p className="mt-2 text-body-md text-body">
              From {ride.store} to a door in {ride.area}. You follow the rider on the map the whole way.
            </p>
          </div>

          <div data-door className={CARD}>
            <p className={STEP}>At your door</p>
            <h2 className={cx(H2, 'mt-1')}>
              Delivered in {ride.minutes} minutes
            </h2>
            <p className="mt-2 text-body-md text-body">Share your delivery code at the door, check the bag, and you are done.</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <ButtonLink href="/shop" size="md">
                Start shopping
              </ButtonLink>
              <Link href="/how-it-works" className={cx(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
