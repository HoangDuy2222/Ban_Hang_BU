import dayjs from 'dayjs';
import { APP_TEXT } from '@/constants/text';
import { NEWS_BADGE_THEMES, NEWS_PAGINATION, NEWS_UI_SIZES } from '@/constants/news';
import { normalizeSlug } from '@/utils/text-utils';
import type { TocHeadingItem } from '@/types/news';

const DATE_DISPLAY_FORMAT = 'DD/MM/YYYY';

export function formatNewsDate(dateStr?: string | null): string {
  if (!dateStr) {
    return '';
  }
  const parsed = dayjs(dateStr);
  return parsed.isValid() ? parsed.format(DATE_DISPLAY_FORMAT) : '';
}

export function formatViewCount(views?: number | null): string {
  return (views ?? 0).toLocaleString(APP_TEXT.COMMON.LOCALE);
}

export function formatTwoDigitRank(rank: number): string {
  return String(rank).padStart(NEWS_PAGINATION.TWO_DIGIT_PAD, '0');
}

export function getCategoryBadgeClasses(badgeTheme?: string | null): string {
  if (badgeTheme === NEWS_BADGE_THEMES.GREEN) {
    return 'bg-tertiary-fixed/60 text-tertiary border border-tertiary/15';
  }
  if (badgeTheme === NEWS_BADGE_THEMES.ORANGE) {
    return 'bg-secondary-fixed text-secondary border border-secondary/15';
  }
  return 'bg-primary-fixed text-primary border border-primary/15';
}

export function normalizeArticleHtml(html?: string | null): string {
  if (!html) {
    return '';
  }
  return html.replace(/&nbsp;|\u00a0/gi, ' ');
}

export function extractTocAndInjectIds(html?: string | null): {
  processedHtml: string;
  headings: TocHeadingItem[];
} {
  if (!html) {
    return { processedHtml: '', headings: [] };
  }

  const normalizedHtml = normalizeArticleHtml(html);
  const headings: TocHeadingItem[] = [];
  let sectionIndex = 0;

  const headingRegex = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi;
  const processedHtml = normalizedHtml.replace(
    headingRegex,
    (_fullMatch, levelStr: string, attrs: string, innerHtml: string) => {
      const plainText = innerHtml
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .trim();

      if (!plainText) {
        return _fullMatch;
      }

      sectionIndex += 1;
      const slugPart = normalizeSlug(plainText);
      const id = slugPart ? `muc-${sectionIndex}-${slugPart}` : `muc-${sectionIndex}`;
      const level =
        levelStr === String(NEWS_UI_SIZES.HEADING_LEVEL_H3)
          ? NEWS_UI_SIZES.HEADING_LEVEL_H3
          : NEWS_UI_SIZES.HEADING_LEVEL_H2;

      headings.push({
        id,
        text: plainText,
        level,
      });

      const cleanedAttrs = attrs.replace(/\sid=["'][^"']*["']/gi, '');
      return `<h${levelStr}${cleanedAttrs} id="${id}" class="scroll-mt-28">${innerHtml}</h${levelStr}>`;
    }
  );

  return { processedHtml, headings };
}
