/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  category: string;
  views: number;
  likes: number;
  dislikes: number;
  createdAt: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  creatorSubscribers: number;
  creatorVerified?: boolean;
  tags: string[];
  isLive?: boolean;
}

export interface ShortVideo {
  id: string;
  title: string;
  videoUrl: string;
  creatorName: string;
  creatorAvatar: string;
  likes: number;
  commentsCount: number;
  shares: number;
  tags: string[];
}

export interface Comment {
  id: string;
  videoId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
  likes: number;
  isAICreatorReply?: boolean;
  isAISimulatedReply?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  videoIds: string[];
  createdAt: string;
}

export interface Channel {
  id: string;
  name: string;
  avatar: string;
  banner: string;
  subscribers: number;
  description: string;
  verified: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  thumbnail?: string;
}
