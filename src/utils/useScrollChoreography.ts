import {type RefObject, useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useReducedMotionPreference} from './webgl';

gsap.registerPlugin(ScrollTrigger);

export function useScrollChoreography(
  containerRef: RefObject<HTMLElement | null>,
  deps: unknown[] = [],
) {
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const root = containerRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Smooth directional section entrances
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((sec) => {
        gsap.fromTo(
          sec,
          {opacity: 0, y: 22},
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      // 2. Staggered card / item cascades within grids
      gsap.utils.toArray<HTMLElement>('.reveal-stagger-group').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>(':scope > .reveal-stagger-item');
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          {opacity: 0, y: 18},
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.065,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      // 3. Precision horizontal accent line draws
      gsap.utils.toArray<HTMLElement>('.reveal-line').forEach((line) => {
        gsap.fromTo(
          line,
          {scaleX: 0, transformOrigin: 'left center'},
          {
            scaleX: 1,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: line,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // 4. Layered subtle scrubbed depth parallax
      gsap.utils.toArray<HTMLElement>('.parallax-depth').forEach((layer) => {
        const parent = layer.parentElement ?? layer;
        gsap.fromTo(
          layer,
          {yPercent: -5},
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: parent,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          },
        );
      });

      // 5. Hero exit parallax depth (never locks scroll)
      gsap.utils.toArray<HTMLElement>('.hero-parallax-layer').forEach((layer) => {
        const heroSec = layer.closest('section') ?? layer;
        gsap.to(layer, {
          yPercent: 9,
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      });

      // 6. Top reading progress hairline
      gsap.utils.toArray<HTMLElement>('.scroll-progress-bar').forEach((bar) => {
        gsap.fromTo(
          bar,
          {scaleX: 0, transformOrigin: 'left center'},
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, containerRef, ...deps]);
}
