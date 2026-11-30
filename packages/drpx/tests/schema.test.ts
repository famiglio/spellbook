/**
 * @file Checks that the JSON and YAML schemas describe the same options.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { defaultLoadersSync } from 'cosmiconfig';

const schemasDir = path.resolve(import.meta.dirname, '../../../schemas');

/**
 * Reads a schema file without its `$id`, which differs per file.
 * @param file - File name in `schemas/`.
 * @returns The schema without `$id`.
 */
function readSchema(file: string): Record<string, unknown> {
  const filepath = path.join(schemasDir, file);
  const content = readFileSync(filepath, 'utf8');
  const schema = (
    file.endsWith('.json')
      ? JSON.parse(content)
      : defaultLoadersSync['.yml'](filepath, content)
  ) as Record<string, unknown>;
  const { $id: _id, ...rest } = schema;
  return rest;
}

describe('drpx configuration schemas', () => {
  it('keeps the JSON and YAML schemas in sync', () => {
    expect(readSchema('drpx.schema.yml')).toEqual(
      readSchema('drpx.schema.json'),
    );
  });

  it('describes every DrpxConfig option', () => {
    const { properties } = readSchema('drpx.schema.json') as {
      properties: Record<string, unknown>;
    };
    expect(
      Object.keys(properties).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(
      [
        '$schema',
        'allowDirty',
        'conventionalCommits',
        'dryRun',
        'engine',
        'forceBump',
        'provenance',
        'publishToJsr',
        'registry',
        'skipBuild',
        'skipGit',
        'skipPublish',
        'stage',
        'summary',
      ].toSorted((a, b) => a.localeCompare(b)),
    );
  });
});
