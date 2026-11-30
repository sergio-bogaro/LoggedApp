import { Moon, Star, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AppearancePreview } from "./AppearancePreview";
import { ChoiceGroup, type ChoiceOption } from "./ChoiceGroup";

import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/settings/hooks";
import {
  setRatingMode,
  setTheme,
  type RatingMode,
  type Theme,
} from "@/store/settings/slice";

type ThemeMode = "light" | "dark";
type ThemePalette = "default" | "purple" | "green";

function resolveMode(theme: Theme): ThemeMode {
  return theme.endsWith("dark") ? "dark" : "light";
}

function resolvePalette(theme: Theme): ThemePalette {
  if (theme.startsWith("purple")) return "purple";
  if (theme.startsWith("green")) return "green";
  return "default";
}

function composeTheme(mode: ThemeMode, palette: ThemePalette): Theme {
  if (palette === "default") return mode;
  return `${palette}-${mode}` as Theme;
}

function StarSample({ count, filled }: { count: number; filled: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-2.5",
            index < filled
              ? "fill-current text-rating"
              : "fill-transparent text-muted-foreground"
          )}
        />
      ))}
    </span>
  );
}

export function AppearanceSection() {
  const { i18n, t } = useTranslation(["common", "themes"]);
  const dispatch = useAppDispatch();
  const { theme, ratingMode } = useAppSelector((state) => state.ui);

  const mode = resolveMode(theme);
  const palette = resolvePalette(theme);
  const language = i18n.resolvedLanguage ?? i18n.language;
  const sampleNumber = new Intl.NumberFormat(language, {
    maximumFractionDigits: 1,
  }).format(8.5);

  const languageOptions: ChoiceOption[] = [
    { value: "en", label: t("languageOptions.en") },
    { value: "pt-BR", label: t("languageOptions.pt-BR") },
  ];

  const modeOptions: ChoiceOption[] = [
    { value: "light", label: t("mode.light", { ns: "themes" }), icon: Sun },
    { value: "dark", label: t("mode.dark", { ns: "themes" }), icon: Moon },
  ];

  /* Signal colours for the palette proof. They mirror the tokens in index.css;
     the dot is only a preview, never the selected-state indicator. */
  const paletteOptions: ChoiceOption[] = [
    {
      value: "default",
      label: t("palette.default", { ns: "themes" }),
      swatchClassName: "bg-[#2f5d50] dark:bg-[#7fb3a0]",
    },
    {
      value: "purple",
      label: t("palette.purple", { ns: "themes" }),
      swatchClassName: "bg-[#6b4fa1] dark:bg-[#b79ae0]",
    },
    {
      value: "green",
      label: t("palette.green", { ns: "themes" }),
      swatchClassName: "bg-[#3f7d3a] dark:bg-[#86c98a]",
    },
  ];

  const ratingOptions: ChoiceOption[] = [
    {
      value: "numeric",
      label: t("rating_numeric"),
      sample: (
        <span className="tabular-nums">
          {t("settings.appearance.example", { value: sampleNumber })}
        </span>
      ),
    },
    {
      value: "stars5",
      label: t("rating_stars5"),
      sample: <StarSample count={5} filled={5} />,
    },
    {
      value: "stars10",
      label: t("rating_stars10"),
      sample: <StarSample count={10} filled={10} />,
    },
  ];

  const changeLanguage = (next: string) => {
    void i18n.changeLanguage(next);
    localStorage.setItem("i18nextLng", next);
  };

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <ChoiceGroup
          legend={t("language")}
          name="settings-language"
          value={language.startsWith("pt") ? "pt-BR" : "en"}
          options={languageOptions}
          onChange={changeLanguage}
        />

        <ChoiceGroup
          legend={t("settings.appearance.mode")}
          name="settings-theme-mode"
          value={mode}
          options={modeOptions}
          onChange={(next) =>
            dispatch(setTheme(composeTheme(next as ThemeMode, palette)))
          }
        />

        <ChoiceGroup
          legend={t("settings.appearance.palette")}
          name="settings-theme-palette"
          value={palette}
          options={paletteOptions}
          onChange={(next) =>
            dispatch(setTheme(composeTheme(mode, next as ThemePalette)))
          }
        />

        <ChoiceGroup
          legend={t("rating_mode")}
          name="settings-rating-mode"
          value={ratingMode}
          options={ratingOptions}
          onChange={(next) => dispatch(setRatingMode(next as RatingMode))}
        />
      </div>

      <AppearancePreview />
    </div>
  );
}
