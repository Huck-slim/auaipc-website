import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { withBase } from './rehype-base-path.mjs';

const root = process.cwd();
const readYaml = (file: string) => YAML.parse(fs.readFileSync(path.join(root, file), 'utf8')) ?? {};

export interface Settings {
  links: { email?: string; instagram?: string; linkedin?: string; interest_form?: string; engage?: string };
  fellowship: { applications_open: boolean; application_url: string };
}

export function getSettings(): Settings {
  const s = readYaml('site-settings.yml');
  return {
    links: s.links ?? {},
    fellowship: {
      applications_open: s.fellowship?.applications_open === true,
      application_url: String(s.fellowship?.application_url ?? '').trim(),
    },
  };
}

/** True only when applications are open AND an application URL is set. */
export function showApplyButton(s: Settings = getSettings()) {
  return s.fellowship.applications_open && /^https?:\/\//i.test(s.fellowship.application_url);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Labels = Record<string, any>;
export function getLabels(): Labels {
  return readYaml('copy/shared-labels.yml');
}

/** Prefix a site-relative path with the deployment base ("/repo" on github.io, "" on a custom domain). */
export function href(p: string) {
  return withBase(import.meta.env.BASE_URL, p);
}

export function isActive(current: string, target: string) {
  const strip = (s: string) => s.replace(/\/+$/, '') || '/';
  const c = strip(current), t = strip(href(target));
  return t === strip(href('/')) ? c === t : c === t || c.startsWith(t + '/');
}
