'use client';

import { ChangeEvent, FC, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { LoaderIcon } from 'lucide-react';
import { FixedCropperRef, ImageRestriction } from 'react-advanced-cropper';

import { session } from '@/entities/session/session.state';
import { squadsApi } from '@/shared/sdk';
import { Squad, UpdateMySquadDto } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { Switch } from '@/shared/ui/atoms/switch';
import { Dialog, DialogContent, DialogHeader, DialogOverlay, DialogTitle } from '@/shared/ui/organisms/dialog';
import { CropperWithZoom } from '@/shared/ui/organisms/cropper-with-zoom';
import { base64ToFile, ensureValidUploadFile, resolveUploadFileFromInput } from '@/shared/utils/file';
import { SocialsForm } from '@/features/user/change-socials';
import { SocialKeys } from '@/features/user/change-socials/data';
import { MessageEditor, MessageEditorSubmitPayload } from '@/features/chat/editor';
import { cn } from '@/shared/utils/cn';
import {
  BLOCK_CLASS_NAME,
  BUTTON_CLASS_NAME,
  CONTROL_HEIGHT_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

const INPUT_CLASS_NAME = cn(CONTROL_HEIGHT_CLASS_NAME, 'px-3 text-base');

type UpdateMySquadFormProps = {
  squad: Squad;
  onUpdated?: (squad: Squad) => void | Promise<void>;
};

export const UpdateMySquadForm: FC<UpdateMySquadFormProps> = ({ squad, onUpdated }) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<FixedCropperRef>(null);
  const [name, setName] = useState(squad.name);
  const [tag, setTag] = useState(squad.tag);
  const [activeCount, setActiveCount] = useState(squad.activeCount?.toString() ?? '0');
  const [recruiting, setRecruiting] = useState(Boolean(squad.recruiting));
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoToCrop, setLogoToCrop] = useState<File | null>(null);
  const [logoToCropPreview, setLogoToCropPreview] = useState('');
  const [cropperOpen, setCropperOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(squad.name);
    setTag(squad.tag);
    setActiveCount(squad.activeCount?.toString() ?? '0');
    setRecruiting(Boolean(squad.recruiting));
    setLogo(null);
    setLogoPreview('');
    setLogoToCrop(null);
    setLogoToCropPreview('');
    setCropperOpen(false);
  }, [squad]);

  useEffect(() => {
    if (!logo) {
      setLogoPreview('');
      return;
    }

    const url = URL.createObjectURL(logo);
    setLogoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [logo]);

  useEffect(() => {
    if (!logoToCrop) {
      setLogoToCropPreview('');
      return;
    }

    const url = URL.createObjectURL(logoToCrop);
    setLogoToCropPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [logoToCrop]);

  const isValid = Boolean(name.trim() && tag.trim());

  const handleSubmit = async () => {
    if (!isValid) return;

    const nextActiveCount = Number(activeCount || 0);
    const dto: UpdateMySquadDto = {};

    if (name.trim() !== squad.name) dto.name = name.trim();
    if (tag.trim() !== squad.tag) dto.tag = tag.trim();
    if (nextActiveCount !== squad.activeCount) dto.activeCount = nextActiveCount;
    if (recruiting !== Boolean(squad.recruiting)) dto.recruiting = recruiting;
    if (logo) dto.logo = logo;

    if (!Object.keys(dto).length) {
      toast('Немає змін для збереження');
      return;
    }

    try {
      setIsSaving(true);
      const { data } = await squadsApi.updateMySquad(dto);

      toast.success('Загін оновлено');
      await session.fetchMe();
      await onUpdated?.(data);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Не вдалося оновити загін';
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeSocials = async (changes: Partial<Record<SocialKeys, string>>) => {
    try {
      setIsSaving(true);
      const { data } = await squadsApi.updateMySquad(changes);

      toast.success('Соціальні мережі загону оновлено');
      await session.fetchMe();
      await onUpdated?.(data);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Не вдалося оновити соціальні мережі загону';
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeDescription = async ({ lexicalState }: MessageEditorSubmitPayload) => {
    try {
      setIsSaving(true);
      const { data } = await squadsApi.updateMySquad({ description: lexicalState });

      toast.success('Опис загону оновлено');
      await session.fetchMe();
      await onUpdated?.(data);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Не вдалося оновити опис загону';
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const logoSrc = logoPreview || squad.logo?.url || '/images/logo.webp';

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = resolveUploadFileFromInput(event.target.files?.[0], event.currentTarget);

    if (!file) return;

    setLogoToCrop(file);
    setCropperOpen(true);
  };

  const handleSaveCroppedLogo = async () => {
    const base64 = cropperRef.current?.getCanvas()?.toDataURL();

    if (!base64) return;

    const file = await base64ToFile(base64, 'squad-logo');

    if (!ensureValidUploadFile(file)) return;

    setLogo(file);
    setCropperOpen(false);
    setLogoToCrop(null);
  };

  const handleCloseCropper = (open: boolean) => {
    setCropperOpen(open);

    if (!open) {
      setLogoToCrop(null);
    }
  };

  return (
    <>
      <Dialog open={cropperOpen} onOpenChange={handleCloseCropper}>
        <DialogOverlay />
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Обрізати лого загону</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3 overflow-hidden">
            {logoToCropPreview && (
              <CropperWithZoom
                ref={cropperRef}
                className="h-64 rounded-sm"
                src={logoToCropPreview}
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
            )}

            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => handleCloseCropper(false)}>
                Скасувати
              </Button>
              <Button type="button" onClick={handleSaveCroppedLogo} disabled={!logoToCropPreview}>
                Застосувати
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className={cn(BLOCK_CLASS_NAME, 'grid gap-x-10 gap-y-5 lg:grid-cols-[10rem_minmax(0,1fr)]')}>
        <div className="flex flex-col items-center gap-3">
          <input
            ref={logoInputRef}
            className="hidden"
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
            disabled={isSaving}
            onChange={handleLogoChange}
          />
          <Image
            src={logoSrc}
            alt={`Емблема загону ${squad.name}`}
            width={144}
            height={144}
            className="size-36 object-contain"
            unoptimized={!logoSrc.startsWith('https')}
          />
          <Button
            type="button"
            variant="secondary"
            className={SOFT_BUTTON_CLASS_NAME}
            disabled={isSaving}
            onClick={() => logoInputRef.current?.click()}>
            Змінити лого
          </Button>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <form
            className="grid min-w-0 gap-x-4 gap-y-6 pt-2 sm:grid-cols-2"
            onSubmit={event => {
              event.preventDefault();
              void handleSubmit();
            }}>
            <Input
              label="Назва загону"
              aria-label="Назва загону"
              className={INPUT_CLASS_NAME}
              value={name}
              disabled={isSaving}
              onChange={event => setName(event.target.value)}
            />
            <Input
              label="Тег загону"
              aria-label="Тег загону"
              className={INPUT_CLASS_NAME}
              value={tag}
              disabled={isSaving}
              onChange={event => setTag(event.target.value)}
            />
            <NumericInput
              label="Активних учасників"
              aria-label="Активних учасників"
              className={INPUT_CLASS_NAME}
              value={activeCount}
              disabled={isSaving}
              onChange={event => setActiveCount(event.target.value)}
            />
            <label className="flex h-11 cursor-pointer items-center justify-between gap-4 sm:h-10">
              <span>Набір у загін</span>
              <Switch
                className="mr-1 scale-125"
                checked={recruiting}
                disabled={isSaving}
                onCheckedChange={setRecruiting}
              />
            </label>
            <Button
              type="submit"
              disabled={isSaving || !isValid}
              className={cn(BUTTON_CLASS_NAME, 'sm:justify-self-start')}>
              {isSaving && <LoaderIcon className="size-4 animate-spin" />}
              Зберегти зміни
            </Button>
          </form>

          <section>
            <h3 className="mb-3 text-xl font-bold">Опис загону</h3>
            <MessageEditor
              key={JSON.stringify(squad.description ?? '')}
              initialState={squad.description}
              placeholder="Напишіть опис загону..."
              maxCharacters={2000}
              disabled={isSaving}
              submitLabel="Зберегти опис"
              clearOnSubmit={false}
              onSubmit={handleChangeDescription}
            />
          </section>

          <section>
            <h3 className="mb-3 text-xl font-bold">Соціальні мережі загону</h3>
            <SocialsForm socials={squad} isLoading={isSaving} onChange={handleChangeSocials} />
          </section>
        </div>
      </div>
    </>
  );
};
