import { useI18n } from '@/i18n';

import { Field, Input } from '../fields';
import { Dialog } from '../overlay';

/** Creates a shelf, or renames the one passed in `name`. */
export function ShelfDialog({ name, onClose }: { name?: string; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Dialog
      title={name ? t.renameShelf : t.newShelf}
      confirmLabel={name ? t.save : t.create}
      confirmVariant="primary"
      onCancel={onClose}
      onConfirm={onClose}>
      <Field label={t.shelfName}>
        <Input defaultValue={name} placeholder={t.shelfPh} maxLength={40} />
      </Field>
    </Dialog>
  );
}
