import { useState } from 'react';

import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { Badge, IconTile } from '@/components/display';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { ShelfDialog } from '@/components/sheets/shelf-dialog';
import { Text } from '@/components/text';
import { library, shelves } from '@/fixtures/library';
import { useI18n } from '@/i18n';
import { libraryIds, statusIcons, statusLabels } from '@/lib/books';
import { goBack } from '@/lib/navigation';

export default function ShelvesScreen() {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const { overlay, open, close } = useOverlay<'newShelf' | 'renameShelf' | 'deleteShelf'>();
  const [selected, setSelected] = useState(shelves[0]);
  const labels = statusLabels(i18n);
  return (
    <Screen>
      <Header border title={t.manageShelves} onBack={() => goBack('/library')} />
      <Body pb={24}>
        <Overline pt={16}>{t.statusShelves}</Overline>
        <Text variant="cap" color="n600" style={{ paddingHorizontal: 20, paddingBottom: 4 }}>
          {t.statusShelvesNote}
        </Text>
        <List>
          {(['want', 'cur', 'read'] as const).map((status) => (
            <Row key={status}>
              <IconTile icon={statusIcons[status]} />
              <Box fill>
                <Text weight="600">{labels[status]}</Text>
                <Text variant="cap" color="n600">
                  {count(libraryIds(status).length, 'books')}
                </Text>
              </Box>
              <Badge icon="lock" label={t.defaultL} />
            </Row>
          ))}
        </List>
        <Overline>{t.customShelves}</Overline>
        <List>
          {shelves.map((shelf) => (
            <Row key={shelf.id} style={{ paddingEnd: 8 }}>
              <IconTile icon="shelf" tone="orange" />
              <Box fill>
                <Text weight="600" dir="auto">
                  {shelf.name}
                </Text>
                <Text variant="cap" color="n600">
                  {count(shelf.bookIds.filter((id) => library[id]).length, 'books')}
                </Text>
              </Box>
              <IconButton
                icon="edit"
                size={20}
                label={fmt(t.renameA, { s: shelf.name })}
                onPress={() => {
                  setSelected(shelf);
                  open('renameShelf');
                }}
              />
              <IconButton
                icon="trash"
                size={20}
                color="red700"
                label={fmt(t.deleteA, { s: shelf.name })}
                onPress={() => {
                  setSelected(shelf);
                  open('deleteShelf');
                }}
              />
            </Row>
          ))}
        </List>
        <Box px={20} pt={16}>
          <Button
            variant="secondary"
            icon="plus"
            label={t.createShelf}
            onPress={() => open('newShelf')}
          />
        </Box>
        <BottomInset />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'newShelf' && <ShelfDialog onClose={close} />}
        {overlay === 'renameShelf' && <ShelfDialog name={selected.name} onClose={close} />}
        {overlay === 'deleteShelf' && (
          <Dialog
            title={fmt(t.delShelfT, { s: selected.name })}
            body={t.delShelfB}
            confirmLabel={t.delete}
            onCancel={close}
            onConfirm={close}
          />
        )}
      </Overlay>
    </Screen>
  );
}
