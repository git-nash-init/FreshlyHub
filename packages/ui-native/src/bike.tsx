import { BIKE_ART as ART, BIKE_LEAN_SHIFT, BIKE_STEER_DEGREES, rideAt, type RidePlan } from '@freshlyhub/core';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Size of the bike on the map: map units per drawing unit. */
const BIKE_SCALE = 0.78;
/** Radius of the soft ring under the bike, in map units. */
const HALO = 17;

const c = ART.colors;

/** The scooter body, rider and delivery box: everything that leans together. Drawn inside an Svg. */
function BikeBody() {
  return (
    <>
      <Path d={ART.body} fill={c.body} stroke={c.outline} strokeWidth={1.2} strokeLinejoin="round" />
      <Ellipse {...ART.headlight} fill={c.headlight} />
      <Path d={ART.handlebar} stroke={c.tyre} strokeWidth={2.2} strokeLinecap="round" />
      {ART.mirrors.map((m) => (
        <Circle key={m.cx} {...m} fill={c.mirror} />
      ))}
      <Rect {...ART.seat} fill={c.seat} />
      {ART.knees.map((k) => (
        <Ellipse key={k.cx} {...k} fill={c.trousers} />
      ))}
      <Rect {...ART.box} fill={c.box} stroke={c.boxEdge} strokeWidth={0.9} />
      <Path d={ART.leaves} fill={c.leaf} />
      <Circle {...ART.seed} fill={c.seed} />
      <Path d={ART.arms} stroke={c.jacket} strokeWidth={3.4} strokeLinecap="round" />
      {ART.hands.map((h) => (
        <Circle key={h.cx} {...h} fill={c.trousers} />
      ))}
      <Ellipse {...ART.torso} fill={c.jacket} stroke={c.jacketEdge} strokeWidth={0.6} />
      <Circle {...ART.helmet} fill={c.helmet} stroke={c.helmetEdge} strokeWidth={0.7} />
      <Path d={ART.visor} fill={c.visor} />
    </>
  );
}

/**
 * The same scooter and rider standing still, for maps where nobody is riding yet.
 * Drawn inside the map's own Svg: `x` and `y` are in the map's units, and the bike points up the screen.
 */
export function ParkedBike({ x, y }: { x: number; y: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${BIKE_SCALE})`}>
      <Ellipse cx={0} cy={1.5} rx={9.5} ry={23} fill="#000000" opacity={0.16} />
      <Rect {...ART.rearWheel} fill={c.tyre} />
      <Rect {...ART.frontWheel} fill={c.tyre} />
      <BikeBody />
      <Rect {...ART.brakeLight} fill={c.brake} opacity={0.3} />
    </G>
  );
}

export interface RideBikeProps {
  plan: RidePlan;
  /** When the rider left the store, in milliseconds. Leave out while the bike is still waiting there. */
  startedAt?: number;
  /** Screen points per map unit, and where the map's top-left corner sits inside the view. */
  unit: number;
  offsetX: number;
  offsetY: number;
  haloColor: string;
}

/**
 * The delivery partner on the map: a scooter and rider seen from above, riding the route.
 * Position, direction, lean, steering and the brake light all come from the planned ride (see rideAt).
 */
export function RideBike({ plan, startedAt, unit, offsetX, offsetY, haloColor }: RideBikeProps) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(plan.route.xs[plan.first]);
  const y = useSharedValue(plan.route.ys[plan.first]);
  const turn = useSharedValue((plan.route.headings[plan.first] * 180) / Math.PI + 90);
  const lean = useSharedValue(0);
  const steer = useSharedValue(0);
  const braking = useSharedValue(0);

  useEffect(() => {
    const elapsed = () => (startedAt === undefined ? 0 : (Date.now() - startedAt) / 1000);
    const apply = () => {
      const state = rideAt(plan, elapsed());
      x.value = state.x;
      y.value = state.y;
      // The drawing points up; a heading of 0 points right.
      turn.value = (state.heading * 180) / Math.PI + 90;
      lean.value = reduceMotion ? 0 : state.lean;
      steer.value = reduceMotion ? 0 : state.steer;
      braking.value = reduceMotion ? 0 : state.braking;
    };
    apply();
    if (startedAt === undefined || elapsed() >= plan.duration) return;
    if (reduceMotion) {
      // No gliding: the bike steps to its new place once a second.
      const timer = setInterval(apply, 1000);
      return () => clearInterval(timer);
    }
    let frame = requestAnimationFrame(function loop() {
      apply();
      if (elapsed() < plan.duration) frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [plan, startedAt, reduceMotion, x, y, turn, lean, steer, braking]);

  const u = unit * BIKE_SCALE;
  const width = ART.width * u;
  const height = ART.height * u;
  const halo = HALO * unit;
  const left = (value: number) => (value + ART.width / 2) * u;
  const top = (value: number) => (value + ART.height / 2) * u;

  const moverStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX + x.value * unit - width / 2 }, { translateY: offsetY + y.value * unit - height / 2 }],
  }));
  const turnStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const frontWheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${steer.value * BIKE_STEER_DEGREES}deg` }] }));
  // Leaning into a turn, seen from above, moves the rider and box towards the inside of the turn while the tyres stay on the road.
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ translateX: lean.value * BIKE_LEAN_SHIFT * u }] }));
  const brakeStyle = useAnimatedStyle(() => ({ opacity: 0.3 + 0.7 * braking.value }));

  const wheelW = 8;
  const wheelH = 14;

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width, height }, moverStyle]}>
      <View style={{ position: 'absolute', left: width / 2 - halo, top: height / 2 - halo, width: halo * 2, height: halo * 2, borderRadius: halo, backgroundColor: haloColor, opacity: 0.16 }} />
      <Animated.View style={[{ width, height }, turnStyle]}>
        <Svg width={width} height={height} viewBox={ART.viewBox} style={{ position: 'absolute' }}>
          <Ellipse cx={0} cy={1.5} rx={9.5} ry={23} fill="#000000" opacity={0.16} />
          <Rect {...ART.rearWheel} fill={c.tyre} />
        </Svg>
        <Animated.View style={[{ position: 'absolute', left: left(ART.steerPivot.x - wheelW / 2), top: top(ART.steerPivot.y - wheelH / 2), width: wheelW * u, height: wheelH * u }, frontWheelStyle]}>
          <Svg width={wheelW * u} height={wheelH * u} viewBox={`${ART.steerPivot.x - wheelW / 2} ${ART.steerPivot.y - wheelH / 2} ${wheelW} ${wheelH}`}>
            <Rect {...ART.frontWheel} fill={c.tyre} />
          </Svg>
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width, height }, bodyStyle]}>
          <Svg width={width} height={height} viewBox={ART.viewBox}>
            <BikeBody />
          </Svg>
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: left(ART.brakeLight.x),
                top: top(ART.brakeLight.y),
                width: ART.brakeLight.width * u,
                height: ART.brakeLight.height * u,
                borderRadius: ART.brakeLight.rx * u,
                backgroundColor: c.brake,
              },
              brakeStyle,
            ]}
          />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
