// ===================== COMMUNITY TYPES =====================
export type Role = "member" | "moderator" | "admin";

export interface CUser {
  id: string;
  name: string;
  avatar: string; // emoji
  avatarImage?: string; // optional uploaded image (data URL) — takes priority over emoji
  color: string; // hex for avatar background
  role: Role;
  banned: boolean;
  lastSeen: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  text: string;
  image?: string; // optional attached image (data URL)
  ts: number;
  replyTo?: string;
  pinned?: boolean;
  announcement?: boolean;
  deleted?: boolean;
  seenBy?: string[]; // user ids who viewed this message ("vu" system)
}

export interface Comment {
  id: string;
  lessonId: string;
  userId: string;
  text: string;
  ts: number;
  editedTs?: number;
  parentId?: string;
  likes: string[]; // user ids
  pinned?: boolean;
}

export interface PrivateMessage {
  id: string;
  from: string;
  to: string;
  text: string;
  ts: number;
  read?: boolean;
}

export interface CNotification {
  id: string;
  userId: string; // recipient
  type: "reply" | "pm" | "mention";
  text: string;
  ts: number;
  read: boolean;
}

export interface CommunitySettings {
  chatEnabled: boolean;
  commentsEnabled: boolean;
  blockedWords: string[];
  disabledLessons: string[];
}

export interface CommunityData {
  users: CUser[];
  chat: ChatMessage[];
  comments: Comment[];
  pms: PrivateMessage[];
  notifications: CNotification[];
  blocks: { by: string; user: string }[]; // user "by" blocked "user"
  settings: CommunitySettings;
}

export function emptyCommunity(): CommunityData {
  return {
    users: [],
    chat: [],
    comments: [],
    pms: [],
    notifications: [],
    blocks: [],
    settings: {
      chatEnabled: true,
      commentsEnabled: true,
      blockedWords: [],
      disabledLessons: [],
    },
  };
}
