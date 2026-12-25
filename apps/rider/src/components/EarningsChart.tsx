import { formatPrice, type EarningDay } from '@freshlyhub/core';
import { Text, spacing, type, useTheme } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { dayTotal, weekdayLong, weekdayShort } from '@/lib/earnings';

const HEIGHT = 208;
const AXIS_LEFT = 44;
const TOP = 22;
const BOTTOM = 30;

/** Rounds the axis top up to a tidy figure: 640 becomes 800, 1,180 becomes 1,200. */
function niceMax(value: number): number {
  if (value <= 0) return 100;
  const steps = [100, 200, 400, 500, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 8000, 10000];
  return steps.find((s) => s >= value) ?? Math.ceil(value / 5000) * 5000;
}

/**
 * Bar chart of earnings per day. Every bar carries its value as text and the highlighted
 * day is named on the axis, so nothing depends on colour. Screen readers get one summary sentence.
 */
export function EarningsChart({ days, highlight }: { days: EarningDay[]; /** Date key of the day to mark as today. */ highlight?: string }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const totals = days.map(dayTotal);
  const max = niceMax(Math.max(...totals, 0));
  const plotH = HEIGHT - TOP - BOTTOM;
  const slot = width > 0 ? (width - AXIS_LEFT) / days.length : 0;
  const barW = Math.min(34, slot * 0.58);
  const best = totals.indexOf(Math.max(...totals));
  const hasData = totals.some((t) => t > 0);
  const summary = hasData
    ? `Bar chart of earnings per day. ${days.map((d, i) => `${weekdayLong(d.date)} ${formatPrice(totals[i])}`).join(', ')}. Highest: ${weekdayLong(days[best].date)} with ${formatPrice(totals[best])}.`
    : 'Bar chart of earnings per day. No earnings in this period yet.';
  const label = { fontFamily: type('badge').fontFamily, fontSize: 11 };
  const strong = { fontFamily: type('titleSm').fontFamily, fontSize: 12 };

  return (
    <View>
      <View accessible accessibilityRole="image" accessibilityLabel={summary} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {[0, 0.5, 1].map((f) => {
              const y = TOP + plotH * (1 - f);
              return (
                <Line key={f} x1={AXIS_LEFT} x2={width} y1={y} y2={y} stroke={f === 0 ? colors.borderStrong : colors.hairline} strokeWidth={1} strokeDasharray={f === 0 ? undefined : '3 4'} />
              );
            })}
            {[0, 0.5, 1].map((f) => (
              <SvgText key={f} x={AXIS_LEFT - 8} y={TOP + plotH * (1 - f) + 4} textAnchor="end" fill={colors.body} {...label}>
                {formatPrice(Math.round(max * f))}
              </SvgText>
            ))}
            {days.map((d, i) => {
              const total = totals[i];
              const h = total > 0 ? Math.max(4, (total / max) * plotH) : 2;
              const cx = AXIS_LEFT + slot * i + slot / 2;
              const today = d.date === highlight;
              return (
                <Rect key={d.date} x={cx - barW / 2} y={TOP + plotH - h} width={barW} height={h} rx={total > 0 ? 4 : 1} fill={today ? colors.primary : colors.ink} />
              );
            })}
            {days.map((d, i) => {
              const total = totals[i];
              if (total <= 0) return null;
              const cx = AXIS_LEFT + slot * i + slot / 2;
              const h = Math.max(4, (total / max) * plotH);
              return (
                <SvgText key={d.date} x={cx} y={TOP + plotH - h - 6} textAnchor="middle" fill={colors.ink} {...label}>
                  {Math.round(total)}
                </SvgText>
              );
            })}
            {days.map((d, i) => {
              const cx = AXIS_LEFT + slot * i + slot / 2;
              const today = d.date === highlight;
              return (
                <SvgText key={d.date} x={cx} y={HEIGHT - 10} textAnchor="middle" fill={today ? colors.ink : colors.body} {...(today ? strong : label)}>
                  {today ? 'Today' : weekdayShort(d.date)}
                </SvgText>
              );
            })}
          </Svg>
        ) : null}
      </View>
      <Text variant="captionSm" color="body" style={{ marginTop: spacing.xs }}>
        Rupees earned per day, including incentives and tips.
      </Text>
    </View>
  );
}
