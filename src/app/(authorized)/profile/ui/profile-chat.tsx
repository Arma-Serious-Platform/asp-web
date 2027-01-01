'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import Link from 'next/link';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/uk';
import toast from 'react-hot-toast';
import { observer } from 'mobx-react-lite';
import {
  CheckIcon,
  ChevronLeftIcon,
  LoaderIcon,
  LogOutIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
  XIcon,
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';

import { chatApi, usersApi } from '@/shared/sdk';
import { Chat, ChatType, MissionCommentMessage, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';
import { cn } from '@/shared/utils/cn';
import { MessageComposer, MessageComposerSubmitPayload } from '@/features/chat/message-composer/message-composer';
import { getMessageText, MessageContent } from '@/entities/comment/lexical-message';
import { MessageAttachmentItem, normalizeMessageAttachments } from '@/entities/attachment/ui/attachment';
import { MessageAttachments } from '@/entities/attachment/ui/message-attachments';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { session } from '@/entities/session/session.state';
import { env } from '@/shared/config/env';
import { ROUTES } from '@/shared/config/routes';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { AddChatMembersDialog, CreateChatDialog } from './chat-dialogs';
import { PlayerAvatar } from './profile-elements';
import { ICON_BUTTON_CLASS_NAME, SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

dayjs.extend(relativeTime);
dayjs.locale('uk');

type ProfileChatProps = {
  initialUserId?: string;
  /** Колір обраного чату та власних повідомлень. */
  activeClassName?: string;
  onInitialUserHandled?: () => void;
};

type ChatMessage = {
  id: string;
  chatId: string;
  userId?: string;
  user?: User;
  message: MissionCommentMessage;
  attachments?: MessageAttachmentItem[];
  createdAt?: string;
  updatedAt?: string;
  editedAt?: string;
};

type ChatDetails = {
  chat: Chat;
  participantUserIds: string[];
  participantUsers: User[];
};

const normalizeRecord = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object') return {};
  return value as Record<string, unknown>;
};

const normalizeChat = (value: unknown): Chat | null => {
  const record = normalizeRecord(value);
  if (typeof record.id !== 'string') return null;

  return {
    id: record.id,
    type: (record.type as ChatType) || ChatType.DIRECT,
    name: typeof record.name === 'string' ? record.name : undefined,
    creatorId: typeof record.creatorId === 'string' ? record.creatorId : undefined,
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : undefined,
  };
};

const directChatPairKey = (a: string, b: string) => (a < b ? `${a}::${b}` : `${b}::${a}`);

/** Coalesces concurrent direct-chat creates for the same pair (e.g. React Strict Mode or parallel handlers). */
const inflightDirectChatCreates = new Map<string, Promise<Chat>>();

function createDirectChatOnce(userIdA: string, userIdB: string, name?: string): Promise<Chat> {
  const key = directChatPairKey(userIdA, userIdB);
  const existing = inflightDirectChatCreates.get(key);
  if (existing) return existing;

  const created = chatApi
    .createChat({
      type: ChatType.DIRECT,
      userIds: [userIdA, userIdB],
      ...(name ? { name } : {}),
    })
    .then(({ data }) => {
      const chat = normalizeChat(data);
      if (!chat) throw new Error('Invalid chat payload');
      return chat;
    })
    .finally(() => {
      inflightDirectChatCreates.delete(key);
    });

  inflightDirectChatCreates.set(key, created);
  return created;
}

const normalizeChatMessage = (value: unknown, chatId: string): ChatMessage | null => {
  const record = normalizeRecord(value);
  if (typeof record.id !== 'string') return null;

  const author = normalizeRecord(record.user);
  const user = typeof author.id === 'string' ? (author as User) : undefined;

  const parseJsonIfPossible = (input: string): unknown => {
    const trimmed = input.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
      return input;
    }
    try {
      return JSON.parse(trimmed);
    } catch {
      return input;
    }
  };

  const extractMessagePayload = (input: unknown, depth = 0): unknown => {
    if (depth > 5) return undefined;
    if (typeof input === 'string') {
      return parseJsonIfPossible(input);
    }
    if (!input || typeof input !== 'object') return undefined;

    const obj = normalizeRecord(input);
    if (obj.root && typeof obj.root === 'object') return obj;
    if (typeof obj.text === 'string') return obj.text;

    const keys = ['message', 'content', 'payload', 'body', 'data', 'value', 'text', 'messageText'] as const;
    for (const key of keys) {
      if (!(key in obj)) continue;
      const nested = extractMessagePayload(obj[key], depth + 1);
      if (nested !== undefined) return nested;
    }

    return undefined;
  };

  const normalizeMessagePayload = (raw: unknown): MissionCommentMessage => {
    const extracted = extractMessagePayload(raw);
    if (typeof extracted === 'string') {
      return { text: extracted } as MissionCommentMessage;
    }
    if (extracted && typeof extracted === 'object') {
      return extracted as MissionCommentMessage;
    }
    return { text: '' } as MissionCommentMessage;
  };

  const rawMessage = record.content ?? record.message;

  return {
    id: record.id,
    chatId: typeof record.chatId === 'string' ? record.chatId : chatId,
    userId: typeof record.userId === 'string' ? record.userId : user?.id,
    user,
    message: normalizeMessagePayload(rawMessage),
    attachments: normalizeMessageAttachments(record.attachments),
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : undefined,
    editedAt: typeof record.editedAt === 'string' ? record.editedAt : undefined,
  };
};

const getUsersFromUnknownArray = (value: unknown): User[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => {
      const record = normalizeRecord(item);
      if (typeof record.id === 'string' && typeof record.nickname === 'string') {
        return record as User;
      }

      const nestedUser = normalizeRecord(record.user);
      if (typeof nestedUser.id === 'string') {
        return nestedUser as User;
      }

      return null;
    })
    .filter((user): user is User => Boolean(user?.id));
};

const normalizeChatDetails = (chat: Chat, value: unknown): ChatDetails => {
  const record = normalizeRecord(value);
  const possibleUsers = [
    ...getUsersFromUnknownArray(record.users),
    ...getUsersFromUnknownArray(record.participants),
    ...getUsersFromUnknownArray(record.members),
  ];
  const uniqueUsers = possibleUsers.filter((user, index, arr) => arr.findIndex(item => item.id === user.id) === index);

  return {
    chat,
    participantUserIds: uniqueUsers.map(user => user.id),
    participantUsers: uniqueUsers,
  };
};

const getArrayPayload = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  const record = normalizeRecord(value);
  if (Array.isArray(record.data)) return record.data as unknown[];
  if (Array.isArray(record.items)) return record.items as unknown[];
  return [];
};

/** Текст останнього повідомлення для списку чатів. */
const getMessagePreview = (message: ChatMessage | null) => {
  if (!message) return undefined;

  return getMessageText(message.message).trim() || (message.attachments?.length ? 'Вкладення' : 'Повідомлення');
};

export const ProfileChat = observer(function ProfileChat({
  initialUserId,
  activeClassName,
  onInitialUserHandled,
}: ProfileChatProps) {
  const [isChatOpen, setIsChatOpen] = useState(Boolean(initialUserId));
  const [lastMessageById, setLastMessageById] = useState<Record<string, string>>({});
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatsLoading, setIsChatsLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCreateChatDialogOpen, setIsCreateChatDialogOpen] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const [isRenamingChat, setIsRenamingChat] = useState(false);
  const [renameChatName, setRenameChatName] = useState('');
  const [isSavingChatRename, setIsSavingChatRename] = useState(false);
  const [isLeavingChat, setIsLeavingChat] = useState(false);
  const [isDeletingChat, setIsDeletingChat] = useState(false);
  const [isConfirmLeaveOpen, setIsConfirmLeaveOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isAddMembersDialogOpen, setIsAddMembersDialogOpen] = useState(false);
  const [isAddingMembers, setIsAddingMembers] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<ChatMessage | null>(null);
  const [isDeletingMessage, setIsDeletingMessage] = useState(false);
  const [activeChatParticipantIds, setActiveChatParticipantIds] = useState<string[]>([]);
  const [userByChatId, setUserByChatId] = useState<Record<string, User | undefined>>({});
  const [directChatByUserId, setDirectChatByUserId] = useState<Record<string, string>>({});
  const [chatActivityById, setChatActivityById] = useState<Record<string, string>>({});
  const handledInitialUserIdRef = useRef<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const activeChatIdRef = useRef<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const chatSectionRef = useRef<HTMLElement>(null);

  const activeChat = useMemo(() => chats.find(chat => chat.id === activeChatId) ?? null, [activeChatId, chats]);
  const currentUserId = session.user?.data?.id;
  const isActiveChatCreator = Boolean(activeChat?.creatorId && activeChat.creatorId === currentUserId);
  const isCommunicationMuted = session.isCommunicationMuted;
  const composerDisabled = isSending || isCommunicationMuted;

  const bumpChatActivity = useCallback((chatId: string, at?: string) => {
    const timestamp = at ?? new Date().toISOString();
    setChatActivityById(prev => {
      const next = { ...prev, [chatId]: timestamp };
      setChats(prevChats =>
        [...prevChats].sort(
          (a, b) =>
            dayjs(next[b.id] ?? b.updatedAt ?? b.createdAt ?? '1970-01-01T00:00:00.000Z').valueOf() -
            dayjs(next[a.id] ?? a.updatedAt ?? a.createdAt ?? '1970-01-01T00:00:00.000Z').valueOf(),
        ),
      );
      return next;
    });
  }, []);

  const loadMessages = useCallback(
    async (chatId: string) => {
      setIsMessagesLoading(true);
      try {
        const { data } = await chatApi.findChatMessages(chatId);
        const payload = Array.isArray(data) ? data : (data.data ?? []);
        const normalized = payload
          .map(item => normalizeChatMessage(item, chatId))
          .filter((item): item is ChatMessage => Boolean(item));
        setMessages(normalized);
        if (normalized.length > 0) {
          const last = normalized[normalized.length - 1];
          bumpChatActivity(chatId, last.createdAt ?? last.updatedAt);
        }
      } catch (error) {
        console.error(error);
        setMessages([]);
        toast.error('Не вдалося завантажити повідомлення');
      } finally {
        setIsMessagesLoading(false);
      }
    },
    [bumpChatActivity],
  );

  const handleUpdateMessage = useCallback(
    async (message: ChatMessage, payload: MessageComposerSubmitPayload) => {
      if (!activeChat) return;

      setIsSending(true);
      try {
        await chatApi.updateChatMessage(activeChat.id, message.id, {
          content: payload.lexicalState,
          attachments: payload.attachments,
          removedAttachmentIds: payload.removedAttachmentIds,
        });
        setEditingMessageId(null);
        await loadMessages(activeChat.id);
        toast.success('Повідомлення оновлено');
      } catch (error) {
        console.error(error);
        toast.error('Не вдалося оновити повідомлення');
      } finally {
        setIsSending(false);
      }
    },
    [activeChat, loadMessages],
  );

  const confirmDeleteMessage = useCallback(async () => {
    if (!activeChat || !messageToDelete) return;

    setIsDeletingMessage(true);
    try {
      await chatApi.deleteChatMessage(activeChat.id, messageToDelete.id);
      setMessages(prev => prev.filter(item => item.id !== messageToDelete.id));
      setEditingMessageId(current => (current === messageToDelete.id ? null : current));
      setMessageToDelete(null);
      toast.success('Повідомлення видалено');
    } catch (error) {
      console.error(error);
      toast.error('Не вдалося видалити повідомлення');
    } finally {
      setIsDeletingMessage(false);
    }
  }, [activeChat, messageToDelete]);

  const loadUsers = useCallback(async () => {
    setIsUsersLoading(true);
    try {
      const { data } = await usersApi.findUsers({ take: 1000, skip: 0 });
      setAllUsers(data.data ?? []);
    } catch (error) {
      console.error(error);
      toast.error('Не вдалося завантажити користувачів');
    } finally {
      setIsUsersLoading(false);
    }
  }, []);

  const hydrateDirectChatPartners = useCallback(
    async (items: Chat[]) => {
      const nextUserByChatId: Record<string, User | undefined> = {};
      const nextDirectByUserId: Record<string, string> = {};

      const details = await Promise.all(
        items.map(async chat => {
          try {
            const { data } = await chatApi.findChatById(chat.id);
            return normalizeChatDetails(chat, data);
          } catch (error) {
            console.error(error);
            return { chat, participantUserIds: [], participantUsers: [] } as ChatDetails;
          }
        }),
      );

      details.forEach(detail => {
        if (detail.chat.type !== ChatType.DIRECT) return;
        const partner = detail.participantUsers.find(user => user.id !== currentUserId);
        if (!partner) return;
        nextUserByChatId[detail.chat.id] = partner;
        nextDirectByUserId[partner.id] = detail.chat.id;
      });

      setUserByChatId(prev => ({ ...nextUserByChatId, ...prev }));
      setDirectChatByUserId(nextDirectByUserId);
    },
    [currentUserId],
  );

  const addOrActivateDirectChat = useCallback(
    async (targetUser: User, notifyOnError = true) => {
      if (!currentUserId) {
        if (notifyOnError) {
          toast.error('Не вдалося визначити поточного користувача');
        }
        return;
      }
      if (targetUser.id === currentUserId) {
        return;
      }

      const existingChatId = directChatByUserId[targetUser.id];
      setIsChatOpen(true);
      if (existingChatId) {
        setActiveChatId(existingChatId);
        return;
      }

      setIsCreatingChat(true);
      try {
        const chat = await createDirectChatOnce(currentUserId, targetUser.id);

        setChats(prev => (prev.some(item => item.id === chat.id) ? prev : [chat, ...prev]));
        setUserByChatId(prev => ({ ...prev, [chat.id]: targetUser }));
        setDirectChatByUserId(prev => ({ ...prev, [targetUser.id]: chat.id }));
        bumpChatActivity(chat.id, chat.updatedAt ?? chat.createdAt);
        setActiveChatId(chat.id);
      } catch (error) {
        console.error(error);
        if (notifyOnError) {
          toast.error('Не вдалося відкрити чат');
        }
      } finally {
        setIsCreatingChat(false);
      }
    },
    [bumpChatActivity, currentUserId, directChatByUserId],
  );

  const createSelectedChat = useCallback(
    async (selectedOtherUserIds: string[], chatName: string) => {
      if (!currentUserId) {
        toast.error('Не вдалося визначити поточного користувача');
        return;
      }

      setIsCreatingChat(true);
      try {
        const type = selectedOtherUserIds.length === 1 ? ChatType.DIRECT : ChatType.GROUP;
        const trimmedName = chatName.trim();

        let chat: Chat | null = null;
        if (type === ChatType.DIRECT) {
          const otherId = selectedOtherUserIds[0];
          chat = await createDirectChatOnce(currentUserId, otherId, trimmedName || undefined);
        } else {
          const { data } = await chatApi.createChat({
            type,
            userIds: [currentUserId, ...selectedOtherUserIds],
            ...(trimmedName ? { name: trimmedName } : {}),
          });
          chat = normalizeChat(data);
        }
        if (!chat) return;

        setChats(prev => (prev.some(item => item.id === chat.id) ? prev : [chat, ...prev]));
        bumpChatActivity(chat.id, chat.updatedAt ?? chat.createdAt);

        if (type === ChatType.DIRECT) {
          const partnerId = selectedOtherUserIds[0];
          const partner = allUsers.find(user => user.id === partnerId);
          if (partner) {
            setUserByChatId(prev => ({ ...prev, [chat.id]: partner }));
            setDirectChatByUserId(prev => ({ ...prev, [partner.id]: chat.id }));
          }
        } else {
          await hydrateDirectChatPartners([chat]);
        }

        setActiveChatId(chat.id);
        setIsChatOpen(true);
        setIsCreateChatDialogOpen(false);
      } catch (error) {
        console.error(error);
        toast.error('Не вдалося створити чат');
      } finally {
        setIsCreatingChat(false);
      }
    },
    [allUsers, bumpChatActivity, currentUserId, hydrateDirectChatPartners],
  );

  const startRenameChat = useCallback(() => {
    if (!activeChat) return;
    const directUser = userByChatId[activeChat.id];
    const defaultName = activeChat.name ?? directUser?.nickname ?? `Чат #${activeChat.id.slice(0, 8)}`;
    setRenameChatName(defaultName);
    setIsRenamingChat(true);
  }, [activeChat, userByChatId]);

  const cancelRenameChat = useCallback(() => {
    setIsRenamingChat(false);
    setRenameChatName('');
  }, []);

  const saveChatRename = useCallback(async () => {
    if (!activeChatId) return;
    const trimmedName = renameChatName.trim();
    setIsSavingChatRename(true);
    try {
      const { data } = await chatApi.updateChat(activeChatId, { name: trimmedName });
      const updatedChat = normalizeChat(data);
      setChats(prev =>
        prev.map(chat => {
          if (chat.id !== activeChatId) return chat;
          return {
            ...chat,
            name: updatedChat?.name ?? trimmedName,
            updatedAt: updatedChat?.updatedAt ?? chat.updatedAt,
          };
        }),
      );
      setIsRenamingChat(false);
      toast.success('Назву чату оновлено');
    } catch (error) {
      console.error(error);
      toast.error('Не вдалося перейменувати чат');
    } finally {
      setIsSavingChatRename(false);
    }
  }, [activeChatId, renameChatName]);

  const removeChatFromState = useCallback((chatId: string) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    setActiveChatId(prev => (prev === chatId ? null : prev));
    setMessages(prev => (activeChatIdRef.current === chatId ? [] : prev));
    setChatActivityById(prev => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });
  }, []);

  const handleLeaveChat = useCallback(async () => {
    if (!activeChatId) return;

    setIsLeavingChat(true);
    try {
      await chatApi.leaveChat(activeChatId);
      removeChatFromState(activeChatId);
      setIsConfirmLeaveOpen(false);
      toast.success('Ви вийшли з чату');
    } catch (error) {
      console.error(error);
      toast.error('Не вдалося вийти з чату');
    } finally {
      setIsLeavingChat(false);
    }
  }, [activeChatId, removeChatFromState]);

  const handleDeleteChat = useCallback(async () => {
    if (!activeChatId) return;

    setIsDeletingChat(true);
    try {
      await chatApi.deleteChat(activeChatId);
      removeChatFromState(activeChatId);
      setIsConfirmDeleteOpen(false);
      toast.success('Чат видалено');
    } catch (error) {
      console.error(error);
      toast.error('Не вдалося видалити чат');
    } finally {
      setIsDeletingChat(false);
    }
  }, [activeChatId, removeChatFromState]);

  const loadActiveChatParticipants = useCallback(async (chatId: string) => {
    try {
      const { data } = await chatApi.findChatById(chatId);
      const record = normalizeRecord(data);
      const participantIds = getArrayPayload(record.users)
        .map(item => {
          const membership = normalizeRecord(item);
          if (membership.leftAt != null) return null;

          const nestedUser = normalizeRecord(membership.user);
          if (typeof nestedUser.id === 'string') return nestedUser.id;
          if (typeof membership.userId === 'string') return membership.userId;

          return null;
        })
        .filter((id): id is string => Boolean(id));

      setActiveChatParticipantIds(participantIds);
    } catch (error) {
      console.error(error);
      setActiveChatParticipantIds([]);
    }
  }, []);

  const addMembers = useCallback(
    async (userIds: string[]) => {
      if (!activeChatId || !userIds.length) return;

      setIsAddingMembers(true);
      try {
        await chatApi.addChatMembers(activeChatId, { userIds });
        await loadActiveChatParticipants(activeChatId);
        setIsAddMembersDialogOpen(false);
        toast.success('Учасників додано');
      } catch (error) {
        console.error(error);
        toast.error('Не вдалося додати учасників');
      } finally {
        setIsAddingMembers(false);
      }
    },
    [activeChatId, loadActiveChatParticipants],
  );

  useEffect(() => {
    const loadChats = async () => {
      setIsChatsLoading(true);
      try {
        const { data } = await chatApi.findChats();
        const rawChats = getArrayPayload(data);
        const nextActivityById: Record<string, string> = {};
        const nextLastMessageById: Record<string, string> = {};
        const normalizedChats = rawChats
          .map(item => {
            const chat = normalizeChat(item);
            if (!chat) return null;

            const record = normalizeRecord(item);
            const lastMessage = getArrayPayload(record.messages)?.[0];
            const lastMessageRecord = normalizeRecord(lastMessage);
            const activityAt =
              (typeof lastMessageRecord.createdAt === 'string' ? lastMessageRecord.createdAt : undefined) ??
              chat.updatedAt ??
              chat.createdAt;

            const lastMessageText = getMessagePreview(normalizeChatMessage(lastMessage, chat.id));
            if (lastMessageText) nextLastMessageById[chat.id] = lastMessageText;

            if (activityAt) {
              nextActivityById[chat.id] = activityAt;
            }
            return chat;
          })
          .filter((chat): chat is Chat => Boolean(chat));

        setChatActivityById(nextActivityById);
        setLastMessageById(nextLastMessageById);
        const sortedChats = [...normalizedChats].sort(
          (a, b) =>
            dayjs(nextActivityById[b.id] ?? b.updatedAt ?? b.createdAt).valueOf() -
            dayjs(nextActivityById[a.id] ?? a.updatedAt ?? a.createdAt).valueOf(),
        );

        // Чат із профілю гравця міг відкритися раніше, ніж завантажився список.
        setChats(prev => [...prev.filter(chat => !sortedChats.some(item => item.id === chat.id)), ...sortedChats]);
        setActiveChatId(current => current ?? sortedChats[0]?.id ?? null);
        await hydrateDirectChatPartners(sortedChats);
      } catch (error) {
        console.error(error);
        toast.error('Не вдалося завантажити чати');
      } finally {
        setIsChatsLoading(false);
      }
    };

    loadChats();
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      setEditingMessageId(null);
      return;
    }

    loadMessages(activeChatId);
  }, [activeChatId, loadMessages]);

  useEffect(() => {
    if (!activeChatId || activeChat?.type !== ChatType.GROUP) {
      setActiveChatParticipantIds([]);
      return;
    }

    void loadActiveChatParticipants(activeChatId);
  }, [activeChat?.type, activeChatId, loadActiveChatParticipants]);

  useEffect(() => {
    if (!initialUserId) {
      handledInitialUserIdRef.current = null;
      return;
    }
    if (handledInitialUserIdRef.current === initialUserId) return;

    handledInitialUserIdRef.current = initialUserId;

    const openDirectChat = async () => {
      try {
        const target = allUsers.find(user => user.id === initialUserId);
        if (target) {
          await addOrActivateDirectChat(target, false);
        } else {
          const { data } = await usersApi.getUserByIdOrNickname(initialUserId);
          await addOrActivateDirectChat(data, false);
        }
      } catch (error) {
        console.error(error);
        handledInitialUserIdRef.current = null;
        toast.error('Не вдалося відкрити чат');
      } finally {
        onInitialUserHandled?.();
      }
    };

    void openDirectChat();
  }, [addOrActivateDirectChat, allUsers, initialUserId, onInitialUserHandled]);

  const activeChatUser = activeChatId ? userByChatId[activeChatId] : undefined;
  const otherUsers = useMemo(() => allUsers.filter(user => user.id !== currentUserId), [allUsers, currentUserId]);
  const usersOutsideChat = useMemo(
    () => otherUsers.filter(user => !activeChatParticipantIds.includes(user.id)),
    [activeChatParticipantIds, otherUsers],
  );

  const resolveChatTitle = (chat: Chat) => {
    if (chat.name) return chat.name;
    const directUser = userByChatId[chat.id];
    if (directUser) return directUser.nickname;
    return `Чат #${chat.id.slice(0, 8)}`;
  };
  const activeChatTitle = activeChat ? resolveChatTitle(activeChat) : '';
  const messageSentAt = messageToDelete && dayjs(messageToDelete.createdAt ?? messageToDelete.updatedAt);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    const apiBaseUrl = env.apiUrl?.replace(/\/api\/?$/, '');
    if (!apiBaseUrl || !session.isAuthorized) {
      return;
    }

    const socket =
      socketRef.current ??
      io(`${apiBaseUrl}/chat`, {
        withCredentials: true,
        transports: ['websocket'],
      });

    socketRef.current = socket;

    const handleNewMessage = (payload: unknown) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      const normalized = normalizeChatMessage(payload, chatId);
      if (!normalized) return;
      if (normalized.chatId !== chatId) return;

      setMessages(prev => {
        if (prev.some(message => message.id === normalized.id)) {
          return prev;
        }
        return [...prev, normalized];
      });
      bumpChatActivity(normalized.chatId, normalized.createdAt ?? normalized.updatedAt);
    };

    const handleChatUpdated = (payload: unknown) => {
      const updatedChat = normalizeChat(payload);
      if (!updatedChat) return;

      setChats(prev =>
        prev.map(chat =>
          chat.id === updatedChat.id
            ? {
                ...chat,
                name: updatedChat.name,
                updatedAt: updatedChat.updatedAt ?? chat.updatedAt,
              }
            : chat,
        ),
      );
    };

    const handleMessageUpdated = (payload: unknown) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      const normalized = normalizeChatMessage(payload, chatId);
      if (!normalized || normalized.chatId !== chatId) return;

      setMessages(prev => prev.map(message => (message.id === normalized.id ? normalized : message)));
      setEditingMessageId(current => (current === normalized.id ? null : current));
    };

    const handleMessageDeleted = (payload: unknown) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      const record = normalizeRecord(payload);
      const messageId = typeof record.id === 'string' ? record.id : null;
      const payloadChatId = typeof record.chatId === 'string' ? record.chatId : chatId;

      if (!messageId || payloadChatId !== chatId) return;

      setMessages(prev => prev.filter(message => message.id !== messageId));
      setEditingMessageId(current => (current === messageId ? null : current));
    };

    const handleChatDeleted = (payload: unknown) => {
      const record = normalizeRecord(payload);
      const chatId = typeof record.chatId === 'string' ? record.chatId : null;
      if (!chatId) return;

      removeChatFromState(chatId);
      toast('Чат було видалено', { icon: 'ℹ️' });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('message_updated', handleMessageUpdated);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('chat_updated', handleChatUpdated);
    socket.on('chat_deleted', handleChatDeleted);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('message_updated', handleMessageUpdated);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('chat_updated', handleChatUpdated);
      socket.off('chat_deleted', handleChatDeleted);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [bumpChatActivity, removeChatFromState, session.isAuthorized]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!activeChatId || !socket) {
      return;
    }

    const joinChat = () => {
      socket.emit('join_chat', { chatId: activeChatId });
    };

    joinChat();
    socket.on('connect', joinChat);

    return () => {
      socket.off('connect', joinChat);
    };
  }, [activeChatId]);

  useEffect(() => {
    const last = messages.at(-1);
    if (last) {
      setLastMessageById(current => ({ ...current, [last.chatId]: getMessagePreview(last) ?? '' }));
    } else if (activeChatId && !isMessagesLoading) {
      setLastMessageById(({ [activeChatId]: _, ...rest }) => rest);
    }
  }, [activeChatId, isMessagesLoading, messages]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'instant',
    });
  }, [activeChatId, isChatOpen, messages]);

  useEffect(() => {
    // На телефоні шапка профілю займає пів екрана: показуємо чат разом із полем для відповіді.
    if (!isChatOpen || !activeChatId || !window.matchMedia('(width < 48rem)').matches) return;

    chatSectionRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [activeChatId, isChatOpen]);

  return (
    <div className="pt-2.5 sm:pt-3">
      {/* На телефоні видно або список, або відкритий чат. */}
      <div className="grid h-[clamp(26rem,calc(100dvh-11.5rem),46rem)] gap-3 md:h-[clamp(22rem,calc(100dvh-var(--profile-chat-top,29.5rem)),56rem)] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside
          className={cn(
            'flex min-h-0 flex-col rounded-2xl bg-white/5.5 p-3 sm:p-4',
            isChatOpen && activeChat && 'max-md:hidden',
          )}>
          <Button
            variant="secondary"
            className={cn(SOFT_BUTTON_CLASS_NAME, 'mb-2.5 w-full')}
            disabled={isUsersLoading || isCreatingChat || !currentUserId}
            onClick={() => {
              if (!currentUserId) {
                toast.error('Не вдалося визначити поточного користувача');
                return;
              }
              setIsCreateChatDialogOpen(true);
            }}>
            <PlusIcon className="size-5" />
            Створити чат
          </Button>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {isChatsLoading || isUsersLoading ? (
              <div className="flex items-center justify-center py-8 text-zinc-400">
                <LoaderIcon className="size-5 animate-spin" />
              </div>
            ) : chats.length === 0 ? (
              <p className="py-2 text-zinc-400">
                У вас поки немає чатів. Створіть перший або напишіть гравцю з його профілю.
              </p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {chats.map(chat => (
                  <li key={chat.id}>
                    <button
                      type="button"
                      aria-current={chat.id === activeChatId}
                      className={cn(
                        'flex w-full cursor-pointer items-center gap-3 rounded-xl p-2.5 text-left outline-none hover:bg-white/6 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset',
                        chat.id === activeChatId && activeClassName,
                      )}
                      onClick={() => {
                        setActiveChatId(chat.id);
                        setIsChatOpen(true);
                      }}>
                      {chat.type === ChatType.GROUP ? (
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
                          <UsersIcon className="size-6 text-zinc-300" />
                        </span>
                      ) : (
                        <PlayerAvatar src={userByChatId[chat.id]?.avatar?.url} />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{resolveChatTitle(chat)}</span>
                        <span className="block truncate text-[15px] text-zinc-400">
                          {lastMessageById[chat.id] ?? 'Повідомлень поки немає'}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <section
          ref={chatSectionRef}
          className={cn(
            'flex scroll-mt-20 min-h-0 min-w-0 flex-col rounded-2xl bg-white/5.5 p-3.5 sm:p-5',
            !(isChatOpen && activeChat) && 'max-md:hidden',
          )}>
          {activeChat && (
            <div className="mb-3 flex min-h-11 items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="До списку чатів"
                className="size-11 md:hidden"
                onClick={() => setIsChatOpen(false)}>
                <ChevronLeftIcon className="size-6" />
              </Button>
              <div className="min-w-0 flex-1">
                {isRenamingChat ? (
                  <Input
                    value={renameChatName}
                    onChange={event => setRenameChatName(event.target.value)}
                    placeholder="Назва чату"
                    className="h-11 px-3 text-base"
                    disabled={isSavingChatRename}
                  />
                ) : (
                  <h2 className="truncate text-[1.375rem] font-bold">{resolveChatTitle(activeChat)}</h2>
                )}
              </div>
              {isRenamingChat ? (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className={ICON_BUTTON_CLASS_NAME}
                    aria-label="Зберегти назву"
                    onClick={saveChatRename}
                    disabled={isSavingChatRename}>
                    {isSavingChatRename ? (
                      <LoaderIcon className="size-4 animate-spin" />
                    ) : (
                      <CheckIcon className="size-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className={ICON_BUTTON_CLASS_NAME}
                    aria-label="Скасувати перейменування"
                    onClick={cancelRenameChat}
                    disabled={isSavingChatRename}>
                    <XIcon className="size-4" />
                  </Button>
                </>
              ) : (
                <>
                  {activeChat.type === ChatType.GROUP && isActiveChatCreator && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={ICON_BUTTON_CLASS_NAME}
                      title="Додати учасників"
                      aria-label="Додати учасників"
                      onClick={() => setIsAddMembersDialogOpen(true)}>
                      <UserPlusIcon className="size-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className={ICON_BUTTON_CLASS_NAME}
                    title="Перейменувати чат"
                    aria-label="Перейменувати чат"
                    onClick={startRenameChat}>
                    <PencilIcon className="size-4" />
                  </Button>
                  {isActiveChatCreator ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(ICON_BUTTON_CLASS_NAME, 'text-red-300')}
                      title="Видалити чат"
                      aria-label="Видалити чат"
                      onClick={() => setIsConfirmDeleteOpen(true)}>
                      <Trash2Icon className="size-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(ICON_BUTTON_CLASS_NAME, 'text-amber-300')}
                      title="Вийти з чату"
                      aria-label="Вийти з чату"
                      onClick={() => setIsConfirmLeaveOpen(true)}>
                      <LogOutIcon className="size-4" />
                    </Button>
                  )}
                </>
              )}
            </div>
          )}

          <div ref={messagesContainerRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-1 pb-4">
            {!activeChat ? (
              <p className="py-3 text-zinc-400">Оберіть чат зі списку</p>
            ) : isMessagesLoading ? (
              <div className="flex items-center justify-center py-8 text-zinc-400">
                <LoaderIcon className="size-5 animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <p className="mt-auto text-zinc-400">Повідомлень поки немає</p>
            ) : (
              <ul className="mt-auto flex flex-col gap-3">
                {messages.map(message => {
                  const isOwnMessage = Boolean(currentUserId && message.userId === currentUserId);
                  const isEditing = editingMessageId === message.id;
                  const author = message.user ?? (isOwnMessage ? undefined : activeChatUser);
                  const sentAt = dayjs(message.createdAt ?? message.updatedAt);

                  return (
                    <li key={message.id} className={cn('flex gap-3', isOwnMessage && 'justify-end')}>
                      {!isOwnMessage && (
                        <Link
                          href={author ? ROUTES.user.profileById(author.id) : '#'}
                          aria-label={`Профіль: ${author?.nickname ?? 'користувач'}`}
                          className="shrink-0 self-start">
                          <PlayerAvatar src={author?.avatar?.url} className="size-10" />
                        </Link>
                      )}
                      <article
                        className={cn(
                          'group flex min-w-0 flex-col',
                          isEditing ? 'w-full' : 'max-w-[85%] lg:max-w-[75%]',
                          isOwnMessage && !isEditing && 'items-end',
                        )}>
                        {isEditing ? (
                          <MessageComposer
                            editingKey={message.id}
                            initialState={message.message}
                            existingAttachments={message.attachments}
                            submitLabel="Зберегти"
                            clearOnSubmit={false}
                            disabled={composerDisabled}
                            maxCharacters={250}
                            showCancel
                            onCancel={() => setEditingMessageId(null)}
                            onSubmit={payload => handleUpdateMessage(message, payload)}
                          />
                        ) : (
                          <>
                            <p className="mb-1 flex flex-wrap gap-x-2 text-sm text-zinc-400">
                              {!isOwnMessage && (
                                <span className="font-semibold">
                                  {author ? <UserNicknameText user={author} /> : 'Користувач'}
                                </span>
                              )}
                              {sentAt.isValid() && <span>{sentAt.fromNow()}</span>}
                              {message.editedAt && <span>(ред.)</span>}
                            </p>
                            <div
                              className={cn(
                                'max-w-full min-w-0 rounded-2xl px-3.5 py-2 wrap-anywhere',
                                isOwnMessage ? activeClassName : 'bg-white/10',
                              )}>
                              <MessageContent message={message.message} />
                              <MessageAttachments attachments={message.attachments} />
                            </div>
                            {isOwnMessage && !isCommunicationMuted && (
                              <div className="flex gap-4 text-sm text-zinc-400 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
                                <button
                                  type="button"
                                  className="min-h-8 cursor-pointer hover:text-white"
                                  aria-label="Редагувати повідомлення"
                                  onClick={() => setEditingMessageId(message.id)}>
                                  Редагувати
                                </button>
                                <button
                                  type="button"
                                  className="min-h-8 cursor-pointer hover:text-red-300"
                                  disabled={isSending || isDeletingMessage}
                                  aria-label="Видалити повідомлення"
                                  onClick={() => setMessageToDelete(message)}>
                                  Видалити
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {activeChat &&
            (isCommunicationMuted ? (
              <p className="py-3.5 text-amber-300">
                Вам заборонено писати повідомлення на час блокування
                {session.user?.data?.bannedUntil
                  ? ` до ${dayjs(session.user?.data.bannedUntil).format('DD.MM.YYYY HH:mm')}`
                  : ''}
                .
              </p>
            ) : (
              <MessageComposer
                className="shrink-0 [&_:has(>[contenteditable])]:min-h-11 [&_[contenteditable]]:max-h-28 [&_[contenteditable]]:min-h-11"
                placeholder="Напишіть повідомлення..."
                maxCharacters={250}
                disabled={composerDisabled}
                onSubmit={async ({ lexicalState, attachments }) => {
                  setIsSending(true);
                  try {
                    if (attachments.length > 0) {
                      await chatApi.sendChatMessage(activeChat.id, {
                        content: lexicalState,
                        attachments,
                      });
                      await loadMessages(activeChat.id);
                      return;
                    }

                    const socket = socketRef.current;
                    if (socket?.connected) {
                      socket.emit('send_message', {
                        chatId: activeChat.id,
                        content: lexicalState,
                      });
                    } else {
                      await chatApi.sendChatMessage(activeChat.id, { content: lexicalState });
                      await loadMessages(activeChat.id);
                    }
                  } catch (error) {
                    console.error(error);
                    toast.error('Не вдалося відправити повідомлення');
                  } finally {
                    setIsSending(false);
                  }
                }}
              />
            ))}
        </section>
      </div>

      <CreateChatDialog
        open={isCreateChatDialogOpen}
        onOpenChange={setIsCreateChatDialogOpen}
        users={otherUsers}
        isLoading={isCreatingChat}
        hasDirectChat={userId => Boolean(directChatByUserId[userId])}
        onOpenDirectChat={user => {
          setIsCreateChatDialogOpen(false);
          void addOrActivateDirectChat(user);
        }}
        onCreate={(userIds, name) => void createSelectedChat(userIds, name)}
      />

      <AddChatMembersDialog
        open={isAddMembersDialogOpen}
        onOpenChange={setIsAddMembersDialogOpen}
        users={usersOutsideChat}
        isLoading={isAddingMembers}
        chatTitle={activeChatTitle}
        onAdd={userIds => void addMembers(userIds)}
      />

      <ConfirmDialog
        open={Boolean(messageToDelete)}
        onOpenChange={open => {
          if (!open && !isDeletingMessage) {
            setMessageToDelete(null);
          }
        }}
        title="Видалити повідомлення?"
        confirmLabel="Видалити"
        danger
        isLoading={isDeletingMessage}
        onConfirm={() => void confirmDeleteMessage()}>
        {messageToDelete && (
          <div className="mb-2 rounded-[14px] bg-black/35 px-4 py-3 wrap-anywhere">
            <span className="block text-[0.9375rem] text-zinc-400">
              {['Ви', messageSentAt?.isValid() && messageSentAt.format('DD.MM.YYYY HH:mm')].filter(Boolean).join(', ')}
            </span>
            <p className="line-clamp-4 text-[1.0625rem] leading-snug whitespace-pre-line">
              {getMessagePreview(messageToDelete)}
            </p>
          </div>
        )}
        <DialogLead>Воно зникне для всіх учасників чату. Цю дію не можна скасувати.</DialogLead>
      </ConfirmDialog>

      <ConfirmDialog
        open={isConfirmLeaveOpen}
        onOpenChange={setIsConfirmLeaveOpen}
        title="Вийти з чату?"
        confirmLabel="Вийти з чату"
        danger
        isLoading={isLeavingChat}
        onConfirm={() => void handleLeaveChat()}>
        <DialogLead>
          Ви більше не бачитимете чат <b className="text-white">«{activeChatTitle}»</b>. Творець чату зможе додати вас
          знову.
        </DialogLead>
      </ConfirmDialog>

      <ConfirmDialog
        open={isConfirmDeleteOpen}
        onOpenChange={setIsConfirmDeleteOpen}
        title="Видалити чат?"
        confirmLabel="Видалити чат"
        danger
        isLoading={isDeletingChat}
        onConfirm={() => void handleDeleteChat()}>
        <DialogLead>
          Чат <b className="text-white">«{activeChatTitle}»</b> і всі повідомлення зникнуть для всіх учасників.
        </DialogLead>
        <DialogLead>Цю дію не можна скасувати.</DialogLead>
      </ConfirmDialog>
    </div>
  );
});
