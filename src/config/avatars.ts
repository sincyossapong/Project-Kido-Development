export interface AvatarOption {
  key: string;
  label: string;
  emoji: string;
  bg: string;
}

export const AVATARS: AvatarOption[] = [
  { key: "fox", label: "Fox", emoji: "🦊", bg: "#FFEAD5" },
  { key: "panda", label: "Panda", emoji: "🐼", bg: "#E6F4F1" },
  { key: "owl", label: "Owl", emoji: "🦉", bg: "#E8EEFF" },
  { key: "lion", label: "Lion", emoji: "🦁", bg: "#FEF3C7" },
  { key: "bunny", label: "Bunny", emoji: "🐰", bg: "#FCE7F3" },
  { key: "dino", label: "Dino", emoji: "🦖", bg: "#DCFCE7" },
];

export function getAvatar(key: string): AvatarOption {
  return AVATARS.find((a) => a.key === key) ?? AVATARS[0];
}

export interface RewardIconOption {
  key: string;
  label: string;
  emoji: string;
}

export const REWARD_ICONS: RewardIconOption[] = [
  { key: "gift", label: "Gift", emoji: "🎁" },
  { key: "icecream", label: "Treat", emoji: "🍦" },
  { key: "game", label: "Playtime", emoji: "🎮" },
  { key: "movie", label: "Movie", emoji: "🎬" },
  { key: "book", label: "Book", emoji: "📚" },
  { key: "park", label: "Outing", emoji: "🎡" },
  { key: "art", label: "Crafts", emoji: "🎨" },
  { key: "star", label: "Special", emoji: "🌟" },
];

export function getRewardIcon(key: string): RewardIconOption {
  return REWARD_ICONS.find((i) => i.key === key) ?? REWARD_ICONS[0];
}
