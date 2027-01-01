'use client';

import { observer } from 'mobx-react-lite';
import { FixedCropperRef, ImageRestriction } from 'react-advanced-cropper';

import { session } from '@/entities/session/session.state';
import { ChangeAvatarState } from '../state/change-avatar.state';
import { Dialog, DialogTitle, DialogContent, DialogFooter, DialogHeader } from '@/shared/ui/organisms/dialog';
import { Button } from '@/shared/ui/atoms/button';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { FileDrop } from '@/shared/ui/moleculas/file-drop';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  base64ToFile,
  ensureValidUploadFile,
  MAX_UPLOAD_FILE_SIZE_MB,
  resolveUploadFileFromInput,
} from '@/shared/utils/file';
import { CropperWithZoom } from '@/shared/ui/organisms/cropper-with-zoom';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

type ChangeAvatarModalProps = {
  model: ChangeAvatarState;
  autoInputClick?: boolean;
};

const ChangeAvatarModal = observer(({ model }: ChangeAvatarModalProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<FixedCropperRef>(null);
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState('');

  const isOpen = model.modal.isOpen;
  const isLoading = model.loader.isLoading;

  useEffect(() => {
    if (!file) {
      setImage('');
      return;
    }

    const url = URL.createObjectURL(file);
    setImage(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!isOpen) setFile(null);
  }, [isOpen]);

  const handleDropFile = (dropped: File) => {
    if (!IMAGE_TYPES.includes(dropped.type)) {
      toast.error('Оберіть зображення PNG, JPG, WEBP або GIF');
      return;
    }

    if (ensureValidUploadFile(dropped)) setFile(dropped);
  };

  const handleSave = async () => {
    const base64 = cropperRef.current?.getCanvas()?.toDataURL();

    if (!base64) return;

    const avatar = await base64ToFile(base64, 'avatar');

    if (!ensureValidUploadFile(avatar)) return;

    model.changeAvatar(avatar);
  };

  return (
    <Dialog open={isOpen} onOpenChange={model.modal.switch}>
      <DialogContent aria-describedby={undefined} className="max-w-115">
        <DialogHeader>
          <DialogTitle>Змінити аватар</DialogTitle>
        </DialogHeader>
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          disabled={isLoading}
          accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
          onChange={e => {
            const selected = resolveUploadFileFromInput(e.target.files?.[0], e.currentTarget);
            // Те саме фото можна обрати знову.
            e.target.value = '';
            if (selected) setFile(selected);
          }}
        />

        {image ? (
          <CropperWithZoom
            ref={cropperRef}
            className="h-72"
            src={image}
            imageRestriction={ImageRestriction.stencil}
            stencilProps={{
              handlers: false,
              lines: true,
              movable: false,
              resizable: false,
            }}
            stencilSize={{
              height: 256,
              width: 256,
            }}
          />
        ) : (
          <FileDrop
            inputRef={inputRef}
            title="Оберіть фото"
            hint={`PNG, JPG, WEBP або GIF, до ${MAX_UPLOAD_FILE_SIZE_MB} МБ`}
            image={session.user?.data?.avatar?.url || '/images/avatar.jpg'}
            onDropFile={handleDropFile}
          />
        )}

        {image ? (
          <DialogFooter className="justify-between">
            <Button variant="soft" disabled={isLoading} onClick={() => inputRef.current?.click()}>
              Інше фото
            </Button>
            <SubmitButton isLoading={isLoading} onClick={() => void handleSave()}>
              Зберегти
            </SubmitButton>
          </DialogFooter>
        ) : (
          <DialogFooter>
            <Button variant="soft" onClick={() => model.modal.close()}>
              Скасувати
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
});

export { ChangeAvatarModal };
