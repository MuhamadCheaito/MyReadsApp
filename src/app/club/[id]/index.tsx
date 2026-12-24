import { router, useLocalSearchParams } from 'expo-router';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { ClubStorefront } from '@/components/club-storefront';
import { TabStrip } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import {
  Alert,
  Avatar,
  Badge,
  Card,
  EmptyState,
  HeroIcon,
  IconTile,
  InitialTile,
  KeyValues,
} from '@/components/display';
import { Icon } from '@/components/icon';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { openUser } from '@/components/review-card';
import { ActionBar, Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import {
  ClubOptionsSheet,
  JoinRequestSheet,
  LeavingAppSheet,
  NewThreadSheet,
} from '@/components/sheets/club-sheets';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { replies, threads } from '@/fixtures/clubs';
import { externalStoreDraft } from '@/fixtures/forms';
import { me, users } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { type ClubView, clubView } from '@/lib/clubs';
import { goBack, useRouteState, useVariant } from '@/lib/navigation';
import { cartView, parseCart } from '@/lib/shop';
import type { ClubRole, Membership } from '@/types';

type ClubTab = 'threads' | 'shop' | 'about' | 'members';
type SheetName = 'request' | 'options' | 'newThread' | 'report' | 'leaveApp' | 'sort' | 'leave';
type ClubParams = {
  id: string;
  membership?: Membership;
  shop?: 'external' | 'hidden' | 'none';
  cart?: string;
};

export default function ClubScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const params = useLocalSearchParams<ClubParams>();
  const club = clubView(params.id, i18n, params.membership);
  const book = bookView(club.bookId, i18n);
  const cart = cartView(parseCart(params.cart), i18n);
  const filled = useVariant() === 'filled';
  const [tab, setTab] = useRouteState<ClubTab>('tab', 'threads');
  const { overlay, open, close } = useOverlay<SheetName>();
  useRouteToast({ c: club.name });

  // `shop` previews the owner's other shop settings on the same club.
  const externalStore =
    params.shop === 'external'
      ? { ...externalStoreDraft }
      : club.shop.mode === 'external'
        ? { name: club.shop.name, url: club.shop.url }
        : undefined;
  const hasShop =
    club.shop.mode === 'native' && params.shop !== 'external' && params.shop !== 'none';
  const tabs: { value: ClubTab; label: string }[] = [
    { value: 'threads', label: t.discussions },
    ...(hasShop ? [{ value: 'shop' as const, label: t.sh_shopTab }] : []),
    { value: 'about', label: t.about },
    { value: 'members', label: t.members },
  ];
  const showCart = tab === 'shop' && cart.shop?.clubId === club.id;
  const toCart = () => router.push({ pathname: '/cart', params: { cart: params.cart } });

  return (
    <Screen topColor={club.bg}>
      <Header
        tint={club.fg}
        style={{ backgroundColor: club.bg }}
        onBack={() => goBack('/clubs')}
        right={
          <>
            {cart.count > 0 && (
              <IconButton
                icon="bag"
                tint={club.fg}
                badge={cart.count}
                label={fmt(t.sh_cartAria, { n: cart.count })}
                onPress={toCart}
              />
            )}
            <IconButton icon="more" tint={club.fg} label={t.more} onPress={() => open('options')} />
          </>
        }
      />
      <Body>
        <Box gap={12} px={20} pb={20} style={{ backgroundColor: club.bg }}>
          <Box row gap={12}>
            <InitialTile
              bordered
              size={72}
              borderRadius={16}
              initial={club.initial}
              bg="rgba(255,255,255,0.16)"
              fg={club.fg}
            />
            <Box fill gap={4}>
              <Text variant="h2" tint={club.fg} dir="auto" accessibilityRole="header">
                {club.name}
              </Text>
              <Text
                variant="cap"
                tint={
                  club.fg
                }>{`${t.createdPre} ${i18n.name(club.owner.name)} · ${club.created}`}</Text>
            </Box>
          </Box>
          <Box row wrap gap={6}>
            <Badge icon={club.isPrivate ? 'lock' : 'globe'} label={club.privacy} />
            <Badge icon="globe" label={club.language} />
            <Badge icon="users" label={club.members} />
          </Box>
        </Box>

        <Box px={20} pt={16} gap={8}>
          <MembershipActions club={club} open={open} />
        </Box>

        <Box px={20} pt={16} gap={12}>
          <Card row gap={12} style={{ alignItems: 'flex-start' }}>
            <BookCover book={book} />
            <Box fill gap={4}>
              <Text variant="overline" color="n600">
                {t.currentBook}
              </Text>
              <Text variant="h3" dir={book.dir}>
                {book.title}
              </Text>
              <Text variant="cap" color="n600" dir={book.dir}>
                {book.author}
              </Text>
              <Box row gap={4} align="flex-start">
                <Icon name="calendar" size={16} color="ink" />
                <Text variant="cap" style={{ flex: 1 }}>
                  {club.scheduleLabel}
                </Text>
              </Box>
              <Button
                variant="tertiary"
                compact
                label={t.openBook}
                trailingIcon="chevR"
                onPress={() => openBook(book.id)}
                style={{ alignSelf: 'flex-start' }}
              />
            </Box>
          </Card>
          {externalStore && (
            <ExternalStoreCard
              name={externalStore.name}
              url={externalStore.url}
              onVisit={() => open('leaveApp')}
            />
          )}
        </Box>

        {club.canRead ? (
          <>
            <TabStrip tabs={tabs} value={tab} onChange={setTab} style={{ marginTop: 12 }} />
            {tab === 'threads' && <ThreadList club={club} />}
            {tab === 'shop' && hasShop && (
              <ClubStorefront
                club={club}
                hidden={params.shop === 'hidden'}
                sortOpen={overlay === 'sort'}
                onSort={() => open('sort')}
                onCloseSort={close}
              />
            )}
            {tab === 'about' && <AboutClub club={club} />}
            {tab === 'members' && <MemberList club={club} />}
          </>
        ) : (
          <AboutClub club={club} locked />
        )}
        <BottomInset min={16} />
      </Body>
      {showCart && (
        <ActionBar>
          <Button
            grow
            icon="bag"
            label={`${fmt(t.sh_viewCartN, { n: cart.count })} · ${cart.subtotalLabel}`}
            onPress={toCart}
          />
        </ActionBar>
      )}

      <Overlay visible={!!overlay && overlay !== 'sort'} onClose={close}>
        {overlay === 'request' && <JoinRequestSheet club={club} onClose={close} />}
        {overlay === 'options' && (
          <ClubOptionsSheet
            club={club}
            onClose={close}
            onReport={() => open('report')}
            onLeave={() => open('leave')}
          />
        )}
        {overlay === 'newThread' && <NewThreadSheet club={club} filled={filled} onClose={close} />}
        {overlay === 'report' && <ReportSheet onClose={close} />}
        {overlay === 'leaveApp' && externalStore && (
          <LeavingAppSheet {...externalStore} onClose={close} />
        )}
        {overlay === 'leave' && (
          <Dialog
            title={fmt(t.leaveT, { c: club.name })}
            body={t.leaveB}
            cancelLabel={t.stay}
            confirmLabel={t.leaveClub}
            onCancel={close}
            onConfirm={close}
          />
        )}
      </Overlay>
    </Screen>
  );
}

function MembershipActions({ club, open }: { club: ClubView; open: (name: SheetName) => void }) {
  const { t } = useI18n();
  const setMembership = (membership: Membership, toast = '') =>
    router.setParams({ membership, toast });
  const explore = () => router.navigate({ pathname: '/clubs', params: { view: 'discover' } });
  const newThread = (compact?: boolean) => (
    <Button
      compact={compact}
      grow={compact}
      icon="plus"
      iconSize={20}
      label={t.newDiscussion}
      onPress={() => open('newThread')}
    />
  );

  switch (club.membership) {
    case 'pending':
      return (
        <>
          <Alert tone="warn" icon="clock" title={t.pendingT} text={t.pendingB} />
          <Button variant="secondary" label={t.cancelReq} onPress={() => setMembership('none')} />
        </>
      );
    case 'declined':
      return (
        <>
          <Alert tone="error" icon="x" title={t.declinedT} text={t.declinedB} />
          <Button variant="secondary" label={t.exploreClubs} onPress={explore} />
        </>
      );
    case 'joined':
      return (
        <Box row wrap gap={12}>
          <Button
            variant="success"
            compact
            grow
            icon="check"
            iconSize={20}
            label={t.joined}
            onPress={() => open('options')}
          />
          {newThread(true)}
        </Box>
      );
    case 'owner':
      return (
        <>
          <Box row wrap gap={12}>
            <Button
              variant="secondary"
              compact
              grow
              icon="users"
              iconSize={20}
              label={t.manageMembers}
              onPress={() =>
                router.push({ pathname: '/club/[id]/members', params: { id: club.id } })
              }>
              <Badge label="3" tone="orange" />
            </Button>
            <Button
              variant="secondary"
              compact
              grow
              icon="store"
              iconSize={20}
              label={t.sh_clubShop}
              onPress={() =>
                router.push({ pathname: '/club/[id]/shop-settings', params: { id: club.id } })
              }
            />
          </Box>
          {newThread()}
        </>
      );
    default:
      return (
        <>
          {club.isPrivate ? (
            <Button icon="lock" label={t.requestJoin} onPress={() => open('request')} />
          ) : (
            <Button
              icon="plus"
              label={t.joinClub2}
              onPress={() => setMembership('joined', 'joinedToast')}
            />
          )}
          <Text variant="cap" color="n600" center>
            {club.isPrivate ? t.requestHelp : t.joinHelp}
          </Text>
        </>
      );
  }
}

function ExternalStoreCard({
  name,
  url,
  onVisit,
}: {
  name: string;
  url: string;
  onVisit: () => void;
}) {
  const { t } = useI18n();
  return (
    <Card gap={10} style={{ padding: 14 }}>
      <Box row gap={12}>
        <IconTile icon="store" tone="indigo" />
        <Box fill gap={4}>
          <Text variant="cap" color="n600">
            {t.sh_clubStore}
          </Text>
          <Text weight="600" dir="auto">
            {name}
          </Text>
          <Text variant="cap" color="n600">
            {url.replace(/^https?:\/\//, '').split('/')[0]}
          </Text>
        </Box>
      </Box>
      <Text variant="cap" color="n600">
        {t.sh_extVisitNote}
      </Text>
      <Button variant="secondary" icon="external" label={t.sh_visitStore} onPress={onVisit} />
    </Card>
  );
}

function ThreadList({ club }: { club: ClubView }) {
  const { t, count, ago, loc, name } = useI18n();
  const clubThreads = threads.filter((thread) => thread.clubId === club.id);
  if (clubThreads.length === 0) return <EmptyState icon="msg" body={t.joinToReply} />;
  return (
    <>
      <List>
        {clubThreads.map((thread) => {
          const author = users[thread.userId];
          return (
            <Row
              key={thread.id}
              top
              onPress={() => router.push({ pathname: '/thread/[id]', params: { id: thread.id } })}>
              <Avatar initials={author.initials} color={author.color} size={28} />
              <Box fill gap={4}>
                {thread.pinned && (
                  <Badge self="flex-start" icon="pin" tone="orange" label={t.pinned} />
                )}
                {thread.spoiler && (
                  <Badge self="flex-start" icon="eyeOff" tone="amber" label={loc(thread.spoiler)} />
                )}
                <Text variant="h3" dir="auto" lines={2}>
                  {thread.title}
                </Text>
                <Text
                  variant="cap"
                  color="n600">{`${name(author.name)} · ${ago(thread.ago)} · ${count(replies[thread.id]?.length ?? 0, 'replies')}`}</Text>
              </Box>
            </Row>
          );
        })}
      </List>
      {club.membership === 'none' && (
        <Text variant="cap" color="n600" center style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          {t.joinToReply}
        </Text>
      )}
    </>
  );
}

function AboutClub({ club, locked }: { club: ClubView; locked?: boolean }) {
  const { t } = useI18n();
  return (
    <Box px={20} pt={16} gap={16}>
      <Text dir="auto">{club.description}</Text>
      <Box gap={8}>
        <Text variant="h3" accessibilityRole="header">
          {t.rules}
        </Text>
        {club.rules.map((rule, index) => (
          <Box key={rule} row gap={12} align="flex-start">
            <Box align="center" style={{ width: 24 }}>
              <Badge label={String(index + 1)} tone="orange" />
            </Box>
            <Text dir="auto" style={{ flex: 1 }}>
              {rule}
            </Text>
          </Box>
        ))}
      </Box>
      {locked ? (
        <Card tone="muted" style={{ padding: 20, alignItems: 'center' }}>
          <HeroIcon icon="lock" tone="indigo" size={48} />
          <Text variant="h3" center>
            {t.lockedT}
          </Text>
          <Text variant="cap" color="n600" center>
            {t.lockedB}
          </Text>
        </Card>
      ) : (
        <KeyValues
          rows={[
            [t.clubLangL, club.language],
            [t.privacyL, club.privacy],
          ]}
        />
      )}
    </Box>
  );
}

function MemberList({ club }: { club: ClubView }) {
  const { t } = useI18n();
  const others = (['u6', 'u2', 'u1', 'u5'] as const).filter((id) => id !== club.ownerId);
  const members: { id: string; role?: ClubRole }[] = [
    { id: club.ownerId, role: 'owner' },
    ...others.map((id) => ({ id: id as string, role: id === 'u6' ? ('mod' as const) : undefined })),
    ...(club.membership === 'joined' ? [{ id: me.id }] : []),
  ];
  return (
    <List>
      {members.map(({ id, role }) => (
        <Row key={id} onPress={() => openUser(id)}>
          <Avatar initials={users[id].initials} color={users[id].color} />
          <Text weight="600" dir="auto" style={{ flex: 1, textAlign: 'start' }}>
            {users[id].name}
          </Text>
          {role && (
            <Badge
              label={role === 'owner' ? t.owner : t.moderator}
              tone={role === 'owner' ? 'orange' : 'indigo'}
            />
          )}
        </Row>
      ))}
    </List>
  );
}
