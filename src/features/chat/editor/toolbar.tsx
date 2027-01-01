'use client';

import type { ReactNode } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getRoot,
  $getSelection,
  $insertNodes,
  $isRangeSelection,
  $createTextNode,
  $createParagraphNode,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
} from 'lexical';
import { TOGGLE_LINK_COMMAND } from '@lexical/link';
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BoldIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  UnderlineIcon,
  LinkIcon,
  SmileIcon,
  VideoIcon,
  ImageIcon,
  LoaderIcon,
} from 'lucide-react';
import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';
import { DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import { cn } from '@/shared/utils/cn';
import { Popover } from '@/shared/ui/moleculas/popover';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/organisms/dialog';
import { $createYouTubeEmbedNode, extractYouTubeVideoId } from './youtube-node';
import { $createImageEmbedNode } from './image-node';
import toast from 'react-hot-toast';
import { IMAGE_FILE_ACCEPT } from '@/shared/utils/attachment-file-types';

type Format = 'bold' | 'italic' | 'underline';

const EMOJI_GRID = [
  '😀',
  '😂',
  '❤️',
  '😍',
  '👍',
  '👎',
  '🙏',
  '🎉',
  '🔥',
  '✨',
  '😢',
  '😅',
  '😎',
  '🤔',
  '👋',
  '💯',
  '✅',
  '❌',
  '⭐',
  '💪',
];

type ToolbarPluginProps = {
  textFormattingOnly?: boolean;
  allowLists?: boolean;
  allowImages?: boolean;
  onUploadImage?: (file: File) => Promise<{ url: string; id?: string }>;
  extraActions?: ReactNode;
  disabled?: boolean;
};

export function ToolbarPlugin({
  textFormattingOnly = false,
  allowLists = false,
  allowImages = false,
  onUploadImage,
  extraActions,
  disabled = false,
}: ToolbarPluginProps) {
  const [editor] = useLexicalComposerContext();
  const [activeFormats, setActiveFormats] = useState<Set<Format>>(new Set());
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const updateFormats = useCallback(() => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        setActiveFormats(new Set());
        return;
      }
      const set = new Set<Format>();
      if (selection.hasFormat('bold')) set.add('bold');
      if (selection.hasFormat('italic')) set.add('italic');
      if (selection.hasFormat('underline')) set.add('underline');
      setActiveFormats(set);
    });
  }, [editor]);

  useEffect(() => {
    return editor.registerUpdateListener(() => {
      updateFormats();
    });
  }, [editor, updateFormats]);

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        updateFormats();
        return false;
      },
      1,
    );
  }, [editor, updateFormats]);

  const applyFormat = (format: Format) => {
    if (disabled) return;
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
  };

  const insertUnorderedList = () => {
    if (disabled) return;
    editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
  };

  const insertOrderedList = () => {
    if (disabled) return;
    editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
  };

  const insertEmoji = (emoji: string) => {
    if (disabled) return;
    editor.focus();
    editor.update(() => {
      let selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        $getRoot().selectEnd();
        selection = $getSelection();
      }
      if ($isRangeSelection(selection)) {
        $insertNodes([$createTextNode(emoji)]);
      }
    });
    setEmojiOpen(false);
  };

  const applyLink = () => {
    if (disabled) return;
    const url = linkUrl.trim();
    if (!url) {
      setLinkOpen(false);
      return;
    }
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, normalized);
    setLinkUrl('');
    setLinkOpen(false);
  };

  const youtubeId = extractYouTubeVideoId(youtubeUrl);

  const insertYouTube = () => {
    if (disabled || !youtubeId) return;
    editor.update(() => {
      const node = $createYouTubeEmbedNode(youtubeId);
      const paragraph = $createParagraphNode();
      $insertNodes([node, paragraph]);
    });
    setYoutubeUrl('');
    setYoutubeOpen(false);
  };

  const handleImagePick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || disabled || !onUploadImage) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Можна додавати лише зображення');
      return;
    }

    setIsUploadingImage(true);
    try {
      const uploaded = await onUploadImage(file);
      editor.update(() => {
        const node = $createImageEmbedNode(uploaded.url, file.name, uploaded.id);
        const paragraph = $createParagraphNode();
        $insertNodes([node, paragraph]);
      });
    } catch {
      toast.error('Не вдалося завантажити зображення');
    } finally {
      setIsUploadingImage(false);
    }
  };

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-0.5 border-b border-white/10 bg-black/40 px-2 py-1 in-data-window:border-transparent in-data-window:bg-transparent in-data-window:pr-25',
        disabled && 'pointer-events-none opacity-50',
      )}>
      <FormatButton
        label="Жирний"
        active={activeFormats.has('bold')}
        onPress={() => applyFormat('bold')}
        icon={<BoldIcon className="size-4" />}
      />
      <FormatButton
        label="Курсив"
        active={activeFormats.has('italic')}
        onPress={() => applyFormat('italic')}
        icon={<ItalicIcon className="size-4" />}
      />
      <FormatButton
        label="Підкреслений"
        active={activeFormats.has('underline')}
        onPress={() => applyFormat('underline')}
        icon={<UnderlineIcon className="size-4" />}
      />

      {allowLists && (
        <>
          <div className="mx-1 w-px self-stretch bg-white/10" aria-hidden />
          <FormatButton label="Список" onPress={insertUnorderedList} icon={<ListIcon className="size-4" />} />
          <FormatButton
            label="Нумерований список"
            onPress={insertOrderedList}
            icon={<ListOrderedIcon className="size-4" />}
          />
        </>
      )}

      {!textFormattingOnly && (
        <>
          <div className="mx-1 w-px self-stretch bg-white/10" aria-hidden />

          <Popover
            open={linkOpen}
            onChange={setLinkOpen}
            title="Посилання"
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                aria-label="Посилання"
                title="Посилання">
                <LinkIcon className="size-4" />
              </Button>
            }
            className="w-80 p-3.5">
            <div className="grid gap-2.5">
              <Input
                type="url"
                inputMode="url"
                label="Адреса"
                placeholder="https://"
                autoComplete="off"
                value={linkUrl}
                onChange={event => setLinkUrl(event.target.value)}
                onKeyDown={event => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  applyLink();
                }}
              />
              <DialogNote>Спершу виділіть текст, який стане посиланням.</DialogNote>
              <Button type="button" size="md" disabled={!linkUrl.trim()} onClick={applyLink}>
                Додати посилання
              </Button>
            </div>
          </Popover>

          <Popover
            open={emojiOpen}
            onChange={setEmojiOpen}
            title="Емодзі"
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                aria-label="Емодзі"
                title="Емодзі">
                <SmileIcon className="size-4" />
              </Button>
            }
            className="w-65">
            <div className="grid grid-cols-5 gap-0.5">
              {EMOJI_GRID.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  className="grid h-12 cursor-pointer place-items-center rounded-lg text-2xl leading-none transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset in-data-sheet:h-13.5"
                  onClick={() => insertEmoji(emoji)}
                  aria-label={`Вставити ${emoji}`}>
                  {emoji}
                </button>
              ))}
            </div>
          </Popover>

          <Dialog open={youtubeOpen} onOpenChange={setYoutubeOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                aria-label="Додати відео"
                title="Додати відео">
                <VideoIcon className="size-4" />
              </Button>
            </DialogTrigger>
            <DialogContent aria-describedby={undefined} className="max-w-115">
              <DialogHeader>
                <DialogTitle>Додати відео</DialogTitle>
              </DialogHeader>
              <Input
                type="url"
                inputMode="url"
                label="Посилання на YouTube"
                placeholder="https://www.youtube.com/watch?v=..."
                autoComplete="off"
                value={youtubeUrl}
                error={youtubeUrl.trim() && !youtubeId ? 'Це не схоже на посилання на відео YouTube' : undefined}
                onChange={event => setYoutubeUrl(event.target.value)}
                onKeyDown={event => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  insertYouTube();
                }}
              />
              <DialogFooter>
                <Button type="button" variant="soft" onClick={() => setYoutubeOpen(false)}>
                  Скасувати
                </Button>
                <Button type="button" disabled={!youtubeId} onClick={insertYouTube}>
                  Додати відео
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {allowImages && onUploadImage && (
            <>
              <input
                ref={imageInputRef}
                type="file"
                accept={IMAGE_FILE_ACCEPT}
                className="hidden"
                onChange={event => void handleImagePick(event)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                aria-label="Додати зображення"
                title="Додати зображення"
                disabled={isUploadingImage}
                onClick={() => imageInputRef.current?.click()}>
                {isUploadingImage ? <LoaderIcon className="size-4 animate-spin" /> : <ImageIcon className="size-4" />}
              </Button>
            </>
          )}
        </>
      )}

      {extraActions && (
        <>
          <div className="mx-1 w-px self-stretch bg-white/10" aria-hidden />
          {extraActions}
        </>
      )}
    </div>
  );
}

function FormatButton({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn('size-8 shrink-0', active && 'bg-white/10 text-lime-400')}
      onClick={e => {
        e.preventDefault();
        onPress();
      }}
      aria-label={label}
      aria-pressed={active}
      title={label}>
      {icon}
    </Button>
  );
}
