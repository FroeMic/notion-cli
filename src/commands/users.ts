import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { UsersEndpoint } from '../api/endpoints/users.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat, type TableColumn } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';

const userColumns: TableColumn[] = [
  { key: 'id', header: 'ID', width: 38 },
  { key: 'name', header: 'Name', width: 25 },
  { key: 'type', header: 'Type', width: 10 },
  {
    key: 'person.email',
    header: 'Email',
    width: 30,
    formatter: (v) => (v as string) ?? '-',
  },
];

export function createUsersCommand(): Command {
  const users = new Command('users').description('Manage Notion users');

  users
    .command('list')
    .description('List all users in the workspace')
    .option('--limit <number>', 'Maximum number of users to return', '100')
    .option('--cursor <string>', 'Pagination cursor')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'table')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (options: { limit: string; cursor?: string; format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const usersEndpoint = new UsersEndpoint(client);

        const response = await usersEndpoint.list({
          page_size: parseInt(options.limit, 10),
          start_cursor: options.cursor,
        });

        const output = formatOutput(
          response.results,
          options.format as OutputFormat,
          userColumns
        );
        console.log(output);

        if (response.has_more && response.next_cursor) {
          console.error(`\nMore results available. Use --cursor ${response.next_cursor}`);
        }
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  users
    .command('get <user-id>')
    .description('Get a user by ID')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (userId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const usersEndpoint = new UsersEndpoint(client);

        const user = await usersEndpoint.get(userId);
        const output = formatOutput(user, options.format as OutputFormat, userColumns);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  users
    .command('me')
    .description('Get the current bot user')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const usersEndpoint = new UsersEndpoint(client);

        const user = await usersEndpoint.me();
        const output = formatOutput(user, options.format as OutputFormat, userColumns);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  return users;
}
