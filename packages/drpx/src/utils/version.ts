/**
 * @file src/utils/version.ts
 * Resolution of the installed drpx CLI version and config version compatibility checks.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reads the `version` field from the nearest `package.json` starting at the
 * directory of this module and walking up towards the package root.
 *
 * @returns drpx version string, or `0.0.1` when it cannot be resolved.
 */
export function getDrpxVersion(): string {
  try {
    let dir = path.dirname(fileURLToPath(import.meta.url));

    for (let depth = 0; depth < 4; depth++) {
      const pkgPath = path.join(dir, 'package.json');
      if (existsSync(pkgPath)) {
        const json = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
          version?: string;
        };
        if (json.version) {
          return json.version;
        }
      }
      dir = path.dirname(dir);
    }
  } catch {
    // Fall through to the default version below.
  }

  return '0.0.1';
}
