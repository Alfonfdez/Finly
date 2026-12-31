import { View } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { ICON_SIZES } from '../../constants/icons';
import { flagColors } from '../../constants/flagColors';
import { THIN_BORDER_RADIUS } from '../componentStyles';
import { HAIRLINE_THICKNESS } from '../../constants/layout';

export function SenyeraIcon({ size = ICON_SIZES.body }: { size?: number }) {
  return (
    <View style={{ width: size, height: size * 0.75, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
      <View style={{ height: HAIRLINE_THICKNESS, backgroundColor: flagColors.senyeraRed }} />
      <View style={{ flex: 1, backgroundColor: flagColors.senyeraYellow }} />
    </View>
  );
}

export function GalicianFlag({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.galicianWhite} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.galicianBlue} strokeWidth={h * 0.28} />
    </Svg>
  );
}

export function BasqueFlag({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  const band = w * 0.086;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.basqueRed} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.basqueGreen} strokeWidth={band} strokeLinecap="square" />
      <Line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
      <Line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={flagColors.basqueWhite} strokeWidth={band} strokeLinecap="square" />
    </Svg>
  );
}

/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg merges the deprecated TransformProps x/y into Rect's shape props; these are SVG coordinates. */
export function UKFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  const w = size;
  const h = size * 0.75;
  const sw = h * 0.15;
  const dw = h * 0.075;
  return (
    <Svg width={w} height={h} viewBox={'0 0 ' + w + ' ' + h}>
      <Rect width={w} height={h} fill={flagColors.ukBlue} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.white} strokeWidth={dw * 2.5} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.white} strokeWidth={dw * 2.5} />
      <Line x1={0} y1={0} x2={w} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Line x1={w} y1={0} x2={0} y2={h} stroke={flagColors.ukRed} strokeWidth={dw} />
      <Rect x={0} y={h / 2 - sw / 2} width={w} height={sw} fill={flagColors.white} />
      <Rect x={w / 2 - sw / 2} y={0} width={sw} height={h} fill={flagColors.white} />
      <Rect x={0} y={h / 2 - sw / 3} width={w} height={sw * 0.66} fill={flagColors.ukRed} />
      <Rect x={w / 2 - sw / 3} y={0} width={sw * 0.66} height={h} fill={flagColors.ukRed} />
    </Svg>
  );
}
/* eslint-enable @typescript-eslint/no-deprecated */

export function SpainFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
      <View style={{ flex: 2, backgroundColor: flagColors.spainYellow }} />
      <View style={{ flex: 1, backgroundColor: flagColors.spainRed }} />
    </View>
  );
}

function VerticalTricolorWeb({ size = ICON_SIZES.body, colors }: { size?: number; colors: string[] }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden', flexDirection: 'row' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

function HorizontalTricolorWeb({ size = ICON_SIZES.body, colors }: { size?: number; colors: string[] }) {
  const h = size * 0.75;
  return (
    <View style={{ width: size, height: h, borderRadius: THIN_BORDER_RADIUS, overflow: 'hidden' }}>
      {colors.map((color, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color }} />
      ))}
    </View>
  );
}

export function FranceFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.franceBlue, flagColors.white, flagColors.franceRed]} />;
}

export function ItalyFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.italyGreen, flagColors.white, flagColors.italyRed]} />;
}

export function GermanyFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <HorizontalTricolorWeb size={size} colors={[flagColors.germanyBlack, flagColors.germanyRed, flagColors.germanyGold]} />;
}

export function PortugalFlagWeb({ size = ICON_SIZES.body }: { size?: number }) {
  return <VerticalTricolorWeb size={size} colors={[flagColors.portugalGreen, flagColors.portugalRed]} />;
}
