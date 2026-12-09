import { BADGE_SHAPES, CONFIG_ICON_SHAPES, type BadgeShape, type ConfigIconShape } from '../constants/types';

interface ShapeConfig {
  accountIconShape: ConfigIconShape;
  categoryIconShape: ConfigIconShape;
}

export const BADGE_KINDS = {
  account: 'account',
  category: 'category',
} as const;

export type BadgeKind = (typeof BADGE_KINDS)[keyof typeof BADGE_KINDS];

export function badgeShapeFor(config: ShapeConfig, kind: BadgeKind): BadgeShape {
  const shape = kind === BADGE_KINDS.account ? config.accountIconShape : config.categoryIconShape;
  return shape === CONFIG_ICON_SHAPES.circle ? BADGE_SHAPES.circle : BADGE_SHAPES.rounded;
}
