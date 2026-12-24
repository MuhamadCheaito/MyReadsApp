import { router } from 'expo-router';
import type { ReactNode } from 'react';

import type { ClubView } from '@/lib/clubs';

import { Box } from './box';
import { InitialTile } from './display';
import { ChevronEnd } from './icon';
import { Row } from './section';
import { Text } from './text';

export const openClub = (id: string) => router.push({ pathname: '/club/[id]', params: { id } });

export function ClubTitle({ club }: { club: ClubView }) {
  return (
    <>
      <InitialTile initial={club.initial} bg={club.bg} fg={club.fg} />
      <Box fill gap={4}>
        <Text variant="h3" dir="auto" lines={2}>
          {club.name}
        </Text>
        <Text variant="cap" color="n600">
          {club.meta}
        </Text>
      </Box>
    </>
  );
}

export function ClubRow({
  club,
  trailing = <ChevronEnd />,
}: {
  club: ClubView;
  trailing?: ReactNode;
}) {
  return (
    <Row onPress={() => openClub(club.id)}>
      <ClubTitle club={club} />
      {trailing}
    </Row>
  );
}
