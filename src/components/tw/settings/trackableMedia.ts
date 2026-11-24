import { Book, BookOpen, Clapperboard, Film, Gamepad2, Music, Tv } from "lucide-react";

import { MediaTypeEnum } from "@/types/media";

/*
 * The seven trackable types, in the order the register reads them. Kept apart
 * from the onboarding control so the settings register and the onboarding list
 * cannot drift in labels, icons or required-key hints.
 */
export const trackableMediaTypes: Array<{ type: MediaTypeEnum; icon: typeof Film }> = [
  { type: MediaTypeEnum.MOVIES, icon: Film },
  { type: MediaTypeEnum.ANIME, icon: Tv },
  { type: MediaTypeEnum.SERIES, icon: Clapperboard },
  { type: MediaTypeEnum.MANGA, icon: BookOpen },
  { type: MediaTypeEnum.BOOK, icon: Book },
  { type: MediaTypeEnum.GAME, icon: Gamepad2 },
  { type: MediaTypeEnum.MUSIC, icon: Music },
];

export const requiredKeyKeys: Partial<Record<MediaTypeEnum, string>> = {
  [MediaTypeEnum.MOVIES]: "settings.tracking.requiresTmdb",
  [MediaTypeEnum.SERIES]: "settings.tracking.requiresTmdb",
  [MediaTypeEnum.GAME]: "settings.tracking.requiresIgdb",
};

/* The settings register names the section where the key is configured. */
export const requiredKeyKeysSettings: Partial<Record<MediaTypeEnum, string>> = {
  [MediaTypeEnum.MOVIES]: "settings.keys.requiresTmdb",
  [MediaTypeEnum.SERIES]: "settings.keys.requiresTmdb",
  [MediaTypeEnum.GAME]: "settings.keys.requiresIgdb",
};
