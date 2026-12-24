import { Image } from 'expo-image';

const art = {
  mark: { source: require('@/assets/svg/mark.svg'), ratio: 120 / 80 },
  lockupOnDark: { source: require('@/assets/svg/lockup-vertical-on-dark.svg'), ratio: 240 / 206 },
  discover: { source: require('@/assets/svg/onboarding-1-discover.svg'), ratio: 4 / 3 },
  track: { source: require('@/assets/svg/onboarding-2-track.svg'), ratio: 4 / 3 },
  connect: { source: require('@/assets/svg/onboarding-3-connect.svg'), ratio: 4 / 3 },
};

type ArtworkProps = {
  name: keyof typeof art;
  width: number | '100%';
  maxWidth?: number;
  label?: string;
  opacity?: number;
};

/** Logo and illustrations from the design's asset set. Pass a label only when the art has meaning. */
export function Artwork({ name, width, maxWidth, label, opacity }: ArtworkProps) {
  const { source, ratio } = art[name];
  return (
    <Image
      source={source}
      contentFit="contain"
      accessible={!!label}
      accessibilityLabel={label}
      style={{ width, maxWidth, aspectRatio: ratio, opacity }}
    />
  );
}
