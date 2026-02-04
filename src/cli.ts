#!/usr/bin/env node

import { Command } from 'commander';
import {
  createUsersCommand,
  createSearchCommand,
  createPagesCommand,
  createBlocksCommand,
  createDatabasesCommand,
  createCommentsCommand,
} from './commands/index.js';

const program = new Command();

program
  .name('notion')
  .description('CLI for interacting with the Notion API')
  .version('1.0.0');

program.addCommand(createUsersCommand());
program.addCommand(createSearchCommand());
program.addCommand(createPagesCommand());
program.addCommand(createBlocksCommand());
program.addCommand(createDatabasesCommand());
program.addCommand(createCommentsCommand());

program.parse();
