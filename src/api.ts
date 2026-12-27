import type {
  AttachmentDoc,
  ChannelDoc,
  ChannelType,
  DmThread,
  FriendStatus,
  LeaderboardEntry,
  MessageDoc,
  MessageKind,
  PlatformStats,
  ProfileCommentDoc,
  ReactionKey,
  ServerDoc,
  ServerKind,
  StickerDoc,
  StoryDoc,
  UserProfile,
  UserProfileDetail,
  VoiceParticipant,
} from './types';

const TOKEN_STORAGE_KEY = 'teledisc_token';

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

let authToken: string | null = readStoredToken();
let unauthorizedHandler: ((reason?: string) => void) | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getAuthToken(): string | null {
  return authToken;
}

export function setUnauthorizedHandler(fn: ((reason?: string) => void) | null): void {
  unauthorizedHandler = fn;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error || `Xatolik (${res.status})`;
    if (
      res.status === 401 &&
      !url.includes('/api/auth/login') &&
      !url.includes('/api/auth/register')
    ) {
      setAuthToken(null);
      unauthorizedHandler?.(msg);
    }
    throw new Error(msg);
  }
  return data as T;
}

export interface BootstrapPayload {
  me: UserProfile;
  users: UserProfile[];
  servers: ServerDoc[];
  channels: ChannelDoc[];
  dmThreads: DmThread[];
  voiceParticipants: Record<string, VoiceParticipant[]>;
  onlineIds: string[];
  adminConfigured: boolean;
}

export const api = {
  register: (payload: {
    username: string;
    password: string;
    displayName: string;
    animatedAvatar: string;
    avatarDecoration: string;
  }) =>
    apiFetch<{ token: string; user: UserProfile; adminConfigured: boolean }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { username: string; password: string }) =>
    apiFetch<{ token: string; user: UserProfile; adminConfigured: boolean }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  bootstrap: () => apiFetch<BootstrapPayload>('/api/bootstrap'),

  getStats: () => apiFetch<PlatformStats>('/api/stats'),

  getUserProfile: (uid: string) =>
    apiFetch<UserProfileDetail>(`/api/users/${encodeURIComponent(uid)}/profile`),

  addProfileComment: (uid: string, text: string) =>
    apiFetch<{ comment: ProfileCommentDoc }>(`/api/users/${encodeURIComponent(uid)}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  deleteProfileComment: (uid: string, commentId: string) =>
    apiFetch<{ ok: boolean }>(`/api/users/${encodeURIComponent(uid)}/comments/${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
    }),

  togglePinProfileComment: (uid: string, commentId: string) =>
    apiFetch<{ comment: ProfileCommentDoc }>(
      `/api/users/${encodeURIComponent(uid)}/comments/${encodeURIComponent(commentId)}/pin`,
      { method: 'PATCH' },
    ),

  voteRep: (uid: string, vote: 1 | -1) =>
    apiFetch<{ repScore: number; repPos: number; repNeg: number; myRepVote: -1 | 0 | 1 }>(
      `/api/users/${encodeURIComponent(uid)}/rep`,
      { method: 'POST', body: JSON.stringify({ vote }) },
    ),

  friendAction: (uid: string, action: 'request' | 'accept' | 'remove') =>
    apiFetch<{ friendStatus: FriendStatus; friendsCount: number }>(
      `/api/users/${encodeURIComponent(uid)}/friend`,
      { method: 'POST', body: JSON.stringify({ action }) },
    ),

  getLeaderboard: () => apiFetch<{ entries: LeaderboardEntry[] }>('/api/leaderboard'),

  getStories: () => apiFetch<{ stories: StoryDoc[] }>('/api/stories'),

  createStory: (payload: {
    mediaUrl?: string;
    mediaType: 'image' | 'video' | 'text';
    caption?: string;
    bgGradient?: string;
  }) =>
    apiFetch<{ story: StoryDoc }>('/api/stories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  viewStory: (storyId: string) =>
    apiFetch<{ viewerIds: string[] }>(`/api/stories/${encodeURIComponent(storyId)}/view`, {
      method: 'POST',
    }),

  reactStory: (storyId: string, emoji: string) =>
    apiFetch<{ reactions: Record<string, string> }>(`/api/stories/${encodeURIComponent(storyId)}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    }),

  deleteStory: (storyId: string) =>
    apiFetch<{ ok: boolean }>(`/api/stories/${encodeURIComponent(storyId)}`, {
      method: 'DELETE',
    }),

  getStickers: () => apiFetch<{ stickers: StickerDoc[] }>('/api/stickers'),

  createSticker: (payload: { name: string; fileId: string }) =>
    apiFetch<{ sticker: StickerDoc }>('/api/stickers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteSticker: (stickerId: string) =>
    apiFetch<{ ok: boolean }>(`/api/stickers/${encodeURIComponent(stickerId)}`, {
      method: 'DELETE',
    }),

  updateMe: (updates: Partial<UserProfile>) =>
    apiFetch<{ user: UserProfile }>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  createServer: (payload: {
    name: string;
    description: string;
    kind: ServerKind;
    isPublic: boolean;
    iconUrl: string;
  }) =>
    apiFetch<{ server: ServerDoc; channels: ChannelDoc[] }>('/api/servers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  joinServer: (serverId: string) =>
    apiFetch<{ server: ServerDoc }>(`/api/servers/${encodeURIComponent(serverId)}/join`, {
      method: 'POST',
    }),

  deleteServer: (serverId: string) =>
    apiFetch<{ ok: boolean }>(`/api/servers/${encodeURIComponent(serverId)}`, {
      method: 'DELETE',
    }),

  createChannel: (
    serverId: string,
    payload: { name: string; topic: string; type: ChannelType; category: string },
  ) =>
    apiFetch<{ channel: ChannelDoc }>(`/api/servers/${encodeURIComponent(serverId)}/channels`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteChannel: (channelId: string) =>
    apiFetch<{ ok: boolean }>(`/api/channels/${encodeURIComponent(channelId)}`, {
      method: 'DELETE',
    }),

  openDm: (targetUserId?: string) =>
    apiFetch<{ thread: DmThread }>('/api/dm', {
      method: 'POST',
      body: JSON.stringify({ targetUserId: targetUserId || '' }),
    }),

  getMessages: (scopeType: 'channel' | 'dm', scopeId: string) =>
    apiFetch<{ messages: MessageDoc[] }>(
      `/api/messages?scopeType=${scopeType}&scopeId=${encodeURIComponent(scopeId)}`,
    ),

  sendMessage: (payload: {
    scopeType: 'channel' | 'dm';
    scopeId: string;
    kind?: MessageKind;
    text?: string;
    replyToId?: string;
    replyToAuthor?: string;
    replyToText?: string;
    forwardedFrom?: string;
    attachment?: { fileId: string; duration?: number };
    poll?: { question: string; options: string[]; multiple?: boolean };
  }) =>
    apiFetch<{ message: MessageDoc }>('/api/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  patchMessage: (
    messageId: string,
    payload: { action: 'edit' | 'pin' | 'react' | 'vote'; text?: string; key?: ReactionKey; optionId?: string },
  ) =>
    apiFetch<{ message: MessageDoc }>(`/api/messages/${encodeURIComponent(messageId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteMessage: (messageId: string) =>
    apiFetch<{ ok: boolean }>(`/api/messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
    }),

  uploadFile: async (file: File | Blob, filename?: string): Promise<AttachmentDoc> => {
    const form = new FormData();
    form.append('file', file, filename || (file instanceof File ? file.name : 'file.webm'));
    return apiFetch<AttachmentDoc>('/api/upload', {
      method: 'POST',
      body: form,
    });
  },

  voiceJoin: (serverId: string, channelId: string) =>
    apiFetch<{ voiceParticipants: Record<string, VoiceParticipant[]> }>('/api/voice/join', {
      method: 'POST',
      body: JSON.stringify({ serverId, channelId }),
    }),

  voiceState: (channelId: string, muted: boolean, deafened: boolean) =>
    apiFetch<{ voiceParticipants: Record<string, VoiceParticipant[]> }>('/api/voice/state', {
      method: 'POST',
      body: JSON.stringify({ channelId, muted, deafened }),
    }),

  voiceLeave: () =>
    apiFetch<{ voiceParticipants: Record<string, VoiceParticipant[]> }>('/api/voice/leave', {
      method: 'POST',
    }),

  claimAdmin: (passcode: string) =>
    apiFetch<{ ok: boolean; user: UserProfile; mode: string }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  adminOverview: () =>
    apiFetch<{
      stats: {
        usersCount: number;
        onlineCount: number;
        premiumCount: number;
        ceoCount: number;
        adminCount: number;
        storiesCount: number;
        stickersCount: number;
        serversCount: number;
        channelsCount: number;
        messagesCount: number;
        filesCount: number;
        totalFilesSize: number;
      };
      users: UserProfile[];
      userComputedStats: Record<
        string,
        {
          messagesCount: number;
          voiceCount: number;
          krujokCount: number;
          fileCount: number;
          pollCount: number;
          reactionsReceived: number;
          reactionsGiven: number;
          serversCount: number;
          xp: number;
          level: number;
          repScore: number;
          friendsCount: number;
        }
      >;
      servers: ServerDoc[];
      recentMessages: MessageDoc[];
      stories: StoryDoc[];
      stickers: StickerDoc[];
    }>('/api/admin/overview'),

  adminUpdateUser: (
    uid: string,
    updates: Partial<
      Pick<
        UserProfile,
        | 'isPremium'
        | 'isVerified'
        | 'isBanned'
        | 'isAdmin'
        | 'isCeo'
        | 'customTitle'
        | 'displayName'
        | 'bio'
        | 'clanBadge'
        | 'badgeTag'
        | 'statOverrides'
      >
    > & { resetStats?: boolean },
  ) =>
    apiFetch<{ user: UserProfile }>(`/api/admin/users/${encodeURIComponent(uid)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  adminDeleteUser: (uid: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(uid)}`, {
      method: 'DELETE',
    }),

  adminBroadcast: (channelId: string, text: string) =>
    apiFetch<{ message: MessageDoc }>('/api/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify({ channelId, text }),
    }),
};
