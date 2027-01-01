'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { CharacterLimitPlugin } from '@lexical/react/LexicalCharacterLimitPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { ListItemNode, ListNode } from '@lexical/list';
import { LinkNode } from '@lexical/link';
import { OverflowNode } from '@lexical/overflow';
import { $getRoot, EditorState } from 'lexical';
import { newMessageAreaTheme } from './theme';
import { YouTubeEmbedNode } from './youtube-node';
import { ImageEmbedNode } from './image-node';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { SendHorizontalIcon } from 'lucide-react';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';
import { ToolbarPlugin } from './toolbar';
import { RichTextBehaviorPlugin } from './rich-text-plugin';
import { MissionCommentMessage } from '@/shared/sdk/types';

export type MessageEditorSubmitPayload = {
  /** Plain text for validation/fallback */
  text: string;
  /** Full Lexical editor state to persist (links, YouTube, formatting) */
  lexicalState: Record<string, unknown>;
};

export type MessageEditorProps = {
  onSubmit?: (payload: MessageEditorSubmitPayload) => void | Promise<void>;
  onChange?: (payload: MessageEditorSubmitPayload) => void;
  initialState?: MissionCommentMessage | null;
  placeholder?: string;
  maxCharacters?: number;
  className?: string;
  disabled?: boolean;
  submitLabel?: string;
  clearOnSubmit?: boolean;
  showSubmit?: boolean;
  textFormattingOnly?: boolean;
  allowLists?: boolean;
  allowImages?: boolean;
  onUploadImage?: (file: File) => Promise<{ url: string; id?: string }>;
  allowEmptySubmit?: boolean;
  toolbarExtra?: ReactNode;
  composerFooter?: ReactNode;
};

const DEFAULT_MAX_CHARACTERS = 2000;

function onError(error: Error) {
  console.error('Lexical MessageEditor:', error);
}

function createPlainTextEditorState(text: string) {
  return {
    root: {
      children: [
        {
          children: [
            {
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
              text,
              type: 'text',
              version: 1,
            },
          ],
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
}

function EditablePlugin({ editable }: { editable: boolean }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    editor.setEditable(editable);
  }, [editor, editable]);

  return null;
}

function InnerEditor({
  onSubmit,
  maxCharacters,
  disabled,
  submitLabel,
  clearOnSubmit,
  allowEmptySubmit = false,
}: {
  onSubmit?: (payload: MessageEditorSubmitPayload) => void | Promise<void>;
  maxCharacters: number;
  disabled?: boolean;
  submitLabel: string;
  clearOnSubmit: boolean;
  allowEmptySubmit?: boolean;
}) {
  const [editor] = useLexicalComposerContext();

  const handleSubmit = async () => {
    if (!onSubmit) return;

    let text = '';
    let hasStructure = false;
    const state = editor.getEditorState();
    state.read(() => {
      const root = $getRoot();
      text = root.getTextContent();
      const children = root.getChildren();
      hasStructure = children.some(node => typeof node.getType === 'function' && node.getType() !== 'paragraph');
    });
    text = text.trim();
    if (!text && !hasStructure && !allowEmptySubmit) return;
    if (text.length > maxCharacters) return;
    const lexicalState = state.toJSON() as unknown as Record<string, unknown>;
    await Promise.resolve(onSubmit({ text, lexicalState }));
    if (clearOnSubmit) {
      editor.update(() => {
        $getRoot().clear();
      });
    }
  };

  return (
    <div className="flex items-end gap-2 border-t border-white/10 bg-black/40 p-2">
      <Button
        type="button"
        variant="default"
        size="sm"
        className="shrink-0 ml-auto"
        onClick={handleSubmit}
        disabled={disabled}
        aria-label={submitLabel}>
        {submitLabel}
        <SendHorizontalIcon className="size-4" />
      </Button>
    </div>
  );
}

const getSubmitPayload = (state: EditorState): MessageEditorSubmitPayload => {
  let text = '';
  state.read(() => {
    text = $getRoot().getTextContent().trim();
  });

  return {
    text,
    lexicalState: state.toJSON() as unknown as Record<string, unknown>,
  };
};

export function MessageEditor({
  onSubmit,
  onChange,
  initialState,
  placeholder = 'Напишіть повідомлення...',
  maxCharacters = DEFAULT_MAX_CHARACTERS,
  className,
  disabled = false,
  submitLabel = 'Відправити',
  clearOnSubmit = true,
  showSubmit = true,
  textFormattingOnly = false,
  allowLists = false,
  allowImages = false,
  onUploadImage,
  allowEmptySubmit = false,
  toolbarExtra,
  composerFooter,
}: MessageEditorProps) {
  const nodes = [
    OverflowNode,
    LinkNode,
    YouTubeEmbedNode,
    ...(allowImages ? [ImageEmbedNode] : []),
    ...(allowLists ? [ListNode, ListItemNode] : []),
  ];
  const initialConfig = {
    namespace: 'MessageEditor',
    theme: newMessageAreaTheme,
    onError,
    editable: !disabled,
    nodes,
    editorState:
      initialState && typeof initialState === 'object'
        ? JSON.stringify(initialState)
        : typeof initialState === 'string'
          ? initialState.trim().startsWith('{')
            ? initialState
            : JSON.stringify(createPlainTextEditorState(initialState))
          : undefined,
  };

  return (
    <div
      className={cn(
        'relative flex w-full flex-col overflow-hidden rounded-lg border border-white/10 bg-black/40 in-data-window:rounded-[10px] in-data-window:border-transparent in-data-window:bg-white/8 in-data-window:focus-within:ring-2 in-data-window:focus-within:ring-lime-500',
        className,
      )}>
      <LexicalComposer initialConfig={initialConfig}>
        <EditablePlugin editable={!disabled} />
        <RichTextBehaviorPlugin />
        <LinkPlugin />
        <ToolbarPlugin
          textFormattingOnly={textFormattingOnly}
          allowLists={allowLists}
          allowImages={allowImages}
          onUploadImage={onUploadImage}
          extraActions={toolbarExtra}
          disabled={disabled}
        />
        <div className="relative min-h-[80px] flex-1">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                aria-placeholder={placeholder}
                className={cn(
                  'min-h-[80px] w-full resize-none overflow-auto px-3 py-2 text-sm text-zinc-100 outline-none in-data-window:min-h-28 in-data-window:text-base placeholder:text-zinc-500 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5',
                  disabled && 'cursor-not-allowed opacity-70',
                )}
                placeholder={null}
              />
            }
            placeholder={
              <div className="pointer-events-none absolute left-3 top-2 text-sm text-zinc-500 in-data-window:text-base in-data-window:text-zinc-400">
                {placeholder}
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
        {allowLists && <ListPlugin />}
        <HistoryPlugin />
        <CharacterLimitPlugin
          charset="UTF-16"
          maxLength={maxCharacters}
          renderer={({ remainingCharacters }) => (
            <div
              className={cn(
                'px-2 py-0.5 text-right text-xs in-data-window:absolute in-data-window:top-2 in-data-window:right-2 in-data-window:text-[0.9375rem]',
                remainingCharacters < 0
                  ? 'text-red-400'
                  : remainingCharacters <= 20
                    ? 'text-amber-400'
                    : 'text-zinc-500 in-data-window:text-zinc-400',
              )}>
              {remainingCharacters < 0 ? `${remainingCharacters}` : `${remainingCharacters} / ${maxCharacters}`}
            </div>
          )}
        />
        {composerFooter}
        {onChange && <OnChangePlugin onChange={state => onChange(getSubmitPayload(state))} />}
        {showSubmit && (
          <InnerEditor
            onSubmit={onSubmit}
            maxCharacters={maxCharacters}
            disabled={disabled}
            submitLabel={submitLabel}
            clearOnSubmit={clearOnSubmit}
            allowEmptySubmit={allowEmptySubmit}
          />
        )}
      </LexicalComposer>
    </div>
  );
}
