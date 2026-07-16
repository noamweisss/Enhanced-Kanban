import m from 'moment';

export const moment: any = m;

export class App {}
export class Component {
  load() {}
  unload() {}
  addChild() {}
  removeChild() {}
  registerEvent() {}
}
export class Events {
  on() {}
  off() {}
  trigger() {}
}
export class Modal {}
export class Notice {}
export class Menu {
  addItem() {
    return this;
  }
  addSeparator() {
    return this;
  }
  showAtMouseEvent() {}
  hide() {}
}
export class MenuItem {}
export class Plugin extends Component {}
export class PluginSettingTab {}
export class Setting {}
export class ItemView extends Component {}
export class TextFileView extends ItemView {}
export class MarkdownView {}
export class MarkdownRenderer {
  static render() {}
}
export class MarkdownRenderChild extends Component {}
export class TAbstractFile {}
export class TFile extends TAbstractFile {}
export class TFolder extends TAbstractFile {}
export class WorkspaceLeaf {}
export class ButtonComponent {}
export class ExtraButtonComponent {}
export class TextComponent {}
export class TextAreaComponent {}
export class ToggleComponent {}
export class DropdownComponent {}
export class SliderComponent {}
export class MomentFormatComponent {}

export class EditorSuggest {
  constructor(..._args: any[]) {}
}
export class SuggestModal {}
export class FuzzySuggestModal {}
export class AbstractInputSuggest {
  constructor(..._args: any[]) {}
}
export class PopoverSuggest {}
export class Scope {
  register() {}
  unregister() {}
}
export class Keymap {
  static isModEvent() {
    return false;
  }
}
export class MarkdownPreviewView {}
export class MarkdownPreviewRenderer {}
export class HoverPopover {}

export const editorLivePreviewField: any = {};
export const editorInfoField: any = {};
export const editorEditorField: any = {};

export function parseLinktext(linktext: string) {
  return { path: linktext, subpath: '' };
}
export function resolveSubpath() {
  return null;
}
export function getAllTags() {
  return [];
}
export function prepareFuzzySearch() {
  return () => null;
}
export function prepareSimpleSearch() {
  return () => null;
}
export function renderResults() {}
export function sortSearchResults() {}
export function stripHeading(s: string) {
  return s;
}
export function setTooltip() {}
export function getFrontMatterInfo(content: string) {
  return { exists: false, frontmatter: '', from: 0, to: 0, contentStart: 0 };
}

export const Platform = {
  isMobile: false,
  isPhone: false,
  isTablet: false,
  isDesktop: true,
  isDesktopApp: true,
};

export function setIcon() {}
export function debounce(fn: any) {
  const wrapped = (...args: any[]) => fn(...args);
  (wrapped as any).cancel = () => {};
  return wrapped as any;
}
export function getLinkpath(p: string) {
  return p;
}
export function normalizePath(p: string) {
  return p;
}
export function requireApiVersion() {
  return true;
}
export function htmlToMarkdown(s: string) {
  return s;
}
export function addIcon() {}

export function parseYaml(str: string): any {
  const out: Record<string, any> = {};
  for (const line of str.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1 || !line.trim()) continue;
    const key = line.slice(0, idx).trim();
    let val: any = line.slice(idx + 1).trim();
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    else if (val !== '' && !isNaN(Number(val))) val = Number(val);
    out[key] = val;
  }
  return out;
}

export function stringifyYaml(obj: any): string {
  return (
    Object.entries(obj || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n') + '\n'
  );
}
