import { astToUnhydratedBoard } from 'src/parsers/formats/list';
import { parseMarkdown } from 'src/parsers/parseMarkdown';

export function createFakeStateManager(settingsOverrides: Record<string, any> = {}) {
  const settings: Record<string, any> = {
    'date-trigger': '@',
    'time-trigger': '@@',
    'date-format': 'YYYY-MM-DD',
    'time-format': 'HH:mm',
    'date-display-format': 'YYYY-MM-DD',
    'link-date-to-daily-note': false,
    'move-tags': false,
    'move-dates': false,
    'move-task-metadata': false,
    'inline-metadata-position': 'body',
    'hide-card-count': false,
    ...settingsOverrides,
  };

  const sm: any = {
    file: { path: 'board.md' },
    app: {
      metadataCache: { getFirstLinkpathDest: () => null },
      vault: {},
    },
    getSetting: (key: string) => settings[key],
    compileSettings: (s: Record<string, any>) => {
      Object.assign(settings, s);
    },
    useSetting: (key: string) => settings[key],
  };

  return sm;
}

export function parseBoard(sm: any, md: string) {
  const { ast, settings, frontmatter } = parseMarkdown(sm, md);
  return astToUnhydratedBoard(sm, settings, frontmatter, ast, md);
}
