'use client';

import { FC, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';

import { MissionImageField } from '@/app/missions/ui/mission-image-field';
import { NEWS_TYPE_LABELS } from '@/entities/news';
import { MessageEditor } from '@/features/chat/editor';
import { newsApi } from '@/shared/sdk';
import { MissionCommentMessage } from '@/shared/sdk/api-model';
import { News, NewsType } from '@/shared/sdk/news/news.schemas';
import { Button } from '@/shared/ui/atoms/button';
import { Field } from '@/shared/ui/atoms/field';
import { DateInput, Input } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from '@/shared/ui/organisms/drawer';
import { FormFooter } from '@/shared/ui/organisms/form-footer';
import { AnnounceDialog } from '../../ui/announce-dialog';
import { ManageNewsState } from '../state/manage-news.state';

type ManageNewsModalProps = {
  state: ManageNewsState;
  onCreateSuccess?: (news: News) => void;
  onUpdateSuccess?: (news: News) => void;
  onDeleteSuccess?: () => void;
};

const typeOptions = Object.values(NewsType).map(value => ({
  label: NEWS_TYPE_LABELS[value],
  value,
}));

const emptyLexical = {
  root: {
    children: [
      {
        children: [],
        direction: null,
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
      },
    ],
    direction: null,
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
};

export const ManageNewsModal: FC<ManageNewsModalProps> = observer(
  ({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
    const news = state.modal.payload?.news;
    const isEdit = Boolean(news?.id);

    const [title, setTitle] = useState('');
    const [type, setType] = useState<NewsType>(NewsType.INFO);
    const [published, setPublished] = useState(false);
    const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [shortDescription, setShortDescription] = useState<Record<string, unknown>>(emptyLexical);
    const [content, setContent] = useState<Record<string, unknown>>(emptyLexical);
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [removeImage, setRemoveImage] = useState(false);

    useEffect(() => {
      if (state.modal.isOpen && state.modal.payload?.mode === 'manage') {
        setTitle(news?.title ?? '');
        setType(news?.type ?? NewsType.INFO);
        setPublished(news?.published ?? false);
        setDate(news?.date ? dayjs(news.date).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'));
        setShortDescription((news?.shortDescription as Record<string, unknown>) ?? emptyLexical);
        setContent((news?.content as Record<string, unknown>) ?? emptyLexical);
        setImage(null);
        setImagePreview(null);
        setRemoveImage(false);
      }

      if (!state.modal.isOpen) {
        setTitle('');
        setType(NewsType.INFO);
        setPublished(false);
        setDate(dayjs().format('YYYY-MM-DD'));
        setShortDescription(emptyLexical);
        setContent(emptyLexical);
        setImage(null);
        setImagePreview(null);
        setRemoveImage(false);
      }
    }, [state.modal.isOpen, state.modal.payload?.mode, news]);

    useEffect(() => {
      if (!image) {
        setImagePreview(null);
        return;
      }
      const url = URL.createObjectURL(image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    }, [image]);

    const uploadContentImage = async (file: File) => {
      const { data } = await newsApi.uploadNewsMedia(file);
      return { url: data.url, id: data.id };
    };

    const handleSubmit = async () => {
      if (!title.trim()) return;

      if (isEdit && news?.id) {
        await state.updateNews(
          {
            id: news.id,
            title: title.trim(),
            type,
            published,
            date,
            shortDescription,
            content,
            image,
            removeImage,
          },
          onUpdateSuccess,
        );
        return;
      }

      await state.createNews(
        {
          title: title.trim(),
          type,
          published,
          date,
          shortDescription,
          content,
          image,
        },
        onCreateSuccess,
      );
    };

    const { isOpen, payload } = state.modal;
    const { isLoading } = state.loader;
    const handleOpenChange = (open: boolean) => !open && state.modal.close();
    const newsTitle = <b className="font-semibold text-white">{news?.title}</b>;

    return (
      <>
        <Drawer open={isOpen && payload?.mode === 'manage'} onOpenChange={handleOpenChange}>
          <DrawerContent aria-describedby={undefined} className="max-w-230">
            <form
              noValidate
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={event => {
                event.preventDefault();
                void handleSubmit();
              }}>
              <DrawerHeader>
                <DrawerTitle>{isEdit ? 'Редагувати новину' : 'Нова новина'}</DrawerTitle>
              </DrawerHeader>
              <DrawerBody>
                <div className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <MissionImageField
                      previewUrl={imagePreview}
                      existingUrl={removeImage ? null : news?.image?.url}
                      onCropped={file => {
                        setImage(file);
                        setRemoveImage(false);
                      }}
                    />
                    {(news?.image?.url || image) && !removeImage && (
                      <Button
                        type="button"
                        size="md"
                        variant="soft"
                        className="sm:h-11"
                        onClick={() => {
                          setImage(null);
                          setRemoveImage(true);
                        }}>
                        Прибрати зображення
                      </Button>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-3.5">
                    <Input
                      autoComplete="off"
                      label="Заголовок"
                      placeholder="Заголовок новини"
                      value={title}
                      onChange={event => setTitle(event.target.value)}
                    />
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <Select
                        required
                        label="Тип"
                        options={typeOptions}
                        value={type}
                        onChange={value => setType((value as NewsType) || NewsType.INFO)}
                      />
                      <DateInput
                        mode="date"
                        label="Дата"
                        value={date}
                        onChange={event => setDate(event.target.value || dayjs().format('YYYY-MM-DD'))}
                      />
                    </div>
                    <SwitchRow
                      title="Опубліковано"
                      hint="Новину бачать усі гравці"
                      checked={published}
                      onChange={setPublished}
                    />
                  </div>
                </div>

                <Field label="Короткий опис" hint="Для прев’ю у списках новин та месенджерах.">
                  <MessageEditor
                    key={`short-${news?.id ?? 'new'}-${isOpen}`}
                    initialState={shortDescription as MissionCommentMessage}
                    placeholder="Коротко про новину"
                    maxCharacters={1000}
                    showSubmit={false}
                    textFormattingOnly
                    onChange={({ lexicalState }) => setShortDescription(lexicalState)}
                  />
                </Field>

                <Field label="Контент">
                  <MessageEditor
                    key={`content-${news?.id ?? 'new'}-${isOpen}`}
                    className="min-h-70"
                    initialState={content as MissionCommentMessage}
                    placeholder="Текст новини"
                    maxCharacters={20000}
                    showSubmit={false}
                    allowLists
                    allowImages
                    onUploadImage={uploadContentImage}
                    onChange={({ lexicalState }) => setContent(lexicalState)}
                  />
                </Field>
              </DrawerBody>
              <FormFooter
                submitLabel={isEdit ? 'Зберегти' : 'Створити'}
                isLoading={isLoading}
                disabled={!title.trim()}
                onCancel={state.modal.close}
              />
            </form>
          </DrawerContent>
        </Drawer>

        <ConfirmDialog
          open={isOpen && payload?.mode === 'delete'}
          onOpenChange={handleOpenChange}
          title="Видалити новину?"
          confirmLabel="Видалити"
          danger
          isLoading={isLoading}
          onConfirm={() => news?.id && void state.deleteNews(news.id, onDeleteSuccess)}>
          <DialogLead>Новину «{newsTitle}» буде видалено. Цю дію не можна скасувати.</DialogLead>
        </ConfirmDialog>

        <AnnounceDialog
          open={isOpen && payload?.mode === 'announce'}
          onOpenChange={handleOpenChange}
          isLoading={isLoading}
          onSend={channels => news?.id && void state.announceNews(news.id, channels)}>
          Новина «{newsTitle}» надійде у вибрані канали.
        </AnnounceDialog>
      </>
    );
  },
);
