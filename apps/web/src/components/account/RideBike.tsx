'use client';

import { BIKE_ART as ART, BIKE_LEAN_SHIFT, BIKE_STEER_DEGREES, rideAt, type RidePlan } from '@freshlyhub/core';
import { useLayoutEffect, useRef } from 'react';

/** Size of the bike on the map: map units per drawing unit. */
const BIKE_SCALE = 0.78;
/** Radius of the soft ring under the bike, in map units. */
const HALO = 17;

/**
 * The delivery partner on the map: a scooter and rider seen from above, riding the route. Drawn inside the
 * map's own svg. Position, direction, lean, steering, the brake light and the green line behind the bike
 * all come from the planned ride (see rideAt), updated on every frame.
 */
export function RideBike({ plan, startedAt }: { plan: RidePlan; startedAt: number }) {
  const mover = useRef<SVGGElement>(null);
  const turner = useRef<SVGGElement>(null);
  const wheel = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const brake = useRef<SVGRectElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const c = ART.colors;
  const startDistance = plan.first * plan.route.step;

  useLayoutEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elapsed = () => (Date.now() - startedAt) / 1000;
    const apply = () => {
      const state = rideAt(plan, elapsed());
      mover.current?.setAttribute('transform', `translate(${state.x.toFixed(2)} ${state.y.toFixed(2)})`);
      // The drawing points up; a heading of 0 points right.
      turner.current?.setAttribute('transform', `rotate(${((state.heading * 180) / Math.PI + 90).toFixed(2)})`);
      wheel.current?.setAttribute('transform', `rotate(${(still ? 0 : state.steer * BIKE_STEER_DEGREES).toFixed(2)} ${ART.steerPivot.x} ${ART.steerPivot.y})`);
      // Leaning into a turn, seen from above, moves the rider and box towards the inside of the turn while the tyres stay on the road.
      body.current?.setAttribute('transform', `translate(${(still ? 0 : state.lean * BIKE_LEAN_SHIFT).toFixed(2)} 0)`);
      if (brake.current) brake.current.style.opacity = String(0.3 + 0.7 * (still ? 0 : state.braking));
      // One dash, as long as the distance ridden so far, starting where the bike set off.
      trail.current?.setAttribute('stroke-dasharray', `0 ${startDistance.toFixed(2)} ${Math.max(0, state.distance - startDistance).toFixed(2)} ${(plan.route.length + 1).toFixed(2)}`);
    };
    apply();
    if (elapsed() >= plan.duration) return;
    if (still) {
      // No gliding: the bike steps to its new place once a second.
      const timer = window.setInterval(apply, 1000);
      return () => window.clearInterval(timer);
    }
    let frame = requestAnimationFrame(function loop() {
      apply();
      if (elapsed() < plan.duration) frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [plan, startedAt, startDistance]);

  return (
    <>
      <path ref={trail} d={plan.route.d} stroke="var(--fh-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={`0 ${plan.route.length + 1}`} />
      <g ref={mover} transform={`translate(${plan.route.xs[plan.first]} ${plan.route.ys[plan.first]})`}>
        <circle r={HALO} fill="var(--fh-primary)" opacity="0.16" />
        <g ref={turner}>
          <g transform={`scale(${BIKE_SCALE})`}>
            <ellipse cx={0} cy={1.5} rx={9.5} ry={23} fill="#000000" opacity="0.16" />
            <rect {...ART.rearWheel} fill={c.tyre} />
            <g ref={wheel}>
              <rect {...ART.frontWheel} fill={c.tyre} />
            </g>
            <g ref={body}>
              <path d={ART.body} fill={c.body} stroke={c.outline} strokeWidth="1.2" strokeLinejoin="round" />
              <ellipse {...ART.headlight} fill={c.headlight} />
              <path d={ART.handlebar} stroke={c.tyre} strokeWidth="2.2" strokeLinecap="round" />
              {ART.mirrors.map((m) => (
                <circle key={m.cx} {...m} fill={c.mirror} />
              ))}
              <rect {...ART.seat} fill={c.seat} />
              {ART.knees.map((k) => (
                <ellipse key={k.cx} {...k} fill={c.trousers} />
              ))}
              <rect {...ART.box} fill={c.box} stroke={c.boxEdge} strokeWidth="0.9" />
              <path d={ART.leaves} fill={c.leaf} />
              <circle {...ART.seed} fill={c.seed} />
              <path d={ART.arms} stroke={c.jacket} strokeWidth="3.4" strokeLinecap="round" />
              {ART.hands.map((h) => (
                <circle key={h.cx} {...h} fill={c.trousers} />
              ))}
              <ellipse {...ART.torso} fill={c.jacket} stroke={c.jacketEdge} strokeWidth="0.6" />
              <circle {...ART.helmet} fill={c.helmet} stroke={c.helmetEdge} strokeWidth="0.7" />
              <path d={ART.visor} fill={c.visor} />
              <rect ref={brake} {...ART.brakeLight} fill={c.brake} style={{ opacity: 0.3 }} />
            </g>
          </g>
        </g>
      </g>
    </>
  );
}
