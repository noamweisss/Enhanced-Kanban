import * as path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      obsidian: path.resolve(__dirname, 'tests/stubs/obsidian.ts'),
      // CJS package whose require('obsidian') can't be aliased at the node
      // resolution layer — stub the whole package instead.
      'obsidian-daily-notes-interface': path.resolve(__dirname, 'tests/stubs/dailyNotes.ts'),
      'obsidian-dataview': path.resolve(__dirname, 'tests/stubs/dataview.ts'),
      // Touches `document` at module load; irrelevant to parser tests.
      'choices.js': path.resolve(__dirname, 'tests/stubs/choices.ts'),
      src: path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
  },
});
