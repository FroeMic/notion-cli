import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { CommentsEndpoint } from '../api/endpoints/comments.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat, type TableColumn } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';
import { createRichText, extractPlainText, type RichText } from '../api/types.js';

const commentColumns: TableColumn[] = [
  { key: 'id', header: 'ID', width: 38 },
  { key: 'discussion_id', header: 'Discussion', width: 38 },
  {
    key: 'rich_text',
    header: 'Content',
    width: 50,
    formatter: (v) => {
      if (!v) return '-';
      if (Array.isArray(v)) {
        return extractPlainText(v as RichText[]);
      }
      return '-';
    },
  },
  { key: 'created_time', header: 'Created', width: 22 },
];

export function createCommentsCommand(): Command {
  const comments = new Command('comments').description('Manage Notion comments');

  comments
    .command('list')
    .description('List comments on a block or page')
    .requiredOption('--block <block-id>', 'Block or page ID to list comments for')
    .option('--limit <number>', 'Maximum number of comments to return', '100')
    .option('--cursor <string>', 'Pagination cursor')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'table')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (options: {
        block: string;
        limit: string;
        cursor?: string;
        format: string;
        apiKey?: string;
      }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const commentsEndpoint = new CommentsEndpoint(client);

          const response = await commentsEndpoint.list({
            block_id: options.block,
            page_size: parseInt(options.limit, 10),
            start_cursor: options.cursor,
          });

          const output = formatOutput(
            response.results,
            options.format as OutputFormat,
            commentColumns
          );
          console.log(output);

          if (response.has_more && response.next_cursor) {
            console.error(`\nMore results available. Use --cursor ${response.next_cursor}`);
          }
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  comments
    .command('create')
    .description('Create a new comment')
    .requiredOption('--page <page-id>', 'Page ID to comment on')
    .requiredOption('--content <text>', 'Comment text')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (options: { page: string; content: string; format: string; apiKey?: string }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const commentsEndpoint = new CommentsEndpoint(client);

          const comment = await commentsEndpoint.create({
            parent: { page_id: options.page },
            rich_text: [createRichText(options.content)],
          });

          const output = formatOutput(comment, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  comments
    .command('reply')
    .description('Reply to an existing discussion')
    .requiredOption('--discussion <discussion-id>', 'Discussion ID to reply to')
    .requiredOption('--content <text>', 'Reply text')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (options: {
        discussion: string;
        content: string;
        format: string;
        apiKey?: string;
      }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const commentsEndpoint = new CommentsEndpoint(client);

          const comment = await commentsEndpoint.create({
            parent: { discussion_id: options.discussion },
            rich_text: [createRichText(options.content)],
          });

          const output = formatOutput(comment, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  return comments;
}
