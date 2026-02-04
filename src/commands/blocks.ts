import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { BlocksEndpoint } from '../api/endpoints/blocks.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat, type TableColumn } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';
import { extractPlainText, type Block, type RichText } from '../api/types.js';

function getBlockText(block: Block): string {
  const blockType = block.type;
  const blockData = block[blockType as keyof Block];

  if (!blockData || typeof blockData !== 'object') {
    return '-';
  }

  if ('rich_text' in blockData && Array.isArray(blockData.rich_text)) {
    return extractPlainText(blockData.rich_text as RichText[]);
  }

  if ('title' in blockData && typeof blockData.title === 'string') {
    return blockData.title;
  }

  if ('url' in blockData && typeof blockData.url === 'string') {
    return blockData.url;
  }

  if ('expression' in blockData && typeof blockData.expression === 'string') {
    return blockData.expression;
  }

  return '-';
}

const blockColumns: TableColumn[] = [
  { key: 'id', header: 'ID', width: 38 },
  { key: 'type', header: 'Type', width: 20 },
  {
    key: 'content',
    header: 'Content',
    width: 50,
  },
  {
    key: 'has_children',
    header: 'Children',
    width: 10,
    formatter: (v) => (v ? 'Yes' : 'No'),
  },
];

export function createBlocksCommand(): Command {
  const blocks = new Command('blocks').description('Manage Notion blocks');

  blocks
    .command('get <block-id>')
    .description('Retrieve a block by ID')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (blockId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const blocksEndpoint = new BlocksEndpoint(client);

        const block = await blocksEndpoint.get(blockId);
        const output = formatOutput(block, options.format as OutputFormat);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  blocks
    .command('children <block-id>')
    .description('List children of a block')
    .option('--limit <number>', 'Maximum number of blocks to return', '100')
    .option('--cursor <string>', 'Pagination cursor')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'table')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        blockId: string,
        options: { limit: string; cursor?: string; format: string; apiKey?: string }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const blocksEndpoint = new BlocksEndpoint(client);

          const response = await blocksEndpoint.getChildren(blockId, {
            page_size: parseInt(options.limit, 10),
            start_cursor: options.cursor,
          });

          const blocksWithContent = response.results.map((block) => ({
            ...block,
            content: getBlockText(block),
          }));

          const output = formatOutput(
            blocksWithContent,
            options.format as OutputFormat,
            blockColumns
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

  blocks
    .command('append <block-id>')
    .description('Append children to a block')
    .requiredOption('--content <json>', 'Block content as JSON array')
    .option('--after <block-id>', 'Insert after this block ID')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        blockId: string,
        options: { content: string; after?: string; format: string; apiKey?: string }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const blocksEndpoint = new BlocksEndpoint(client);

          const children = JSON.parse(options.content) as Parameters<
            BlocksEndpoint['append']
          >[1]['children'];

          const response = await blocksEndpoint.append(blockId, {
            children,
            after: options.after,
          });

          const output = formatOutput(response.results, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  blocks
    .command('update <block-id>')
    .description('Update a block')
    .requiredOption('--content <json>', 'Block update content as JSON')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (blockId: string, options: { content: string; format: string; apiKey?: string }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const blocksEndpoint = new BlocksEndpoint(client);

          const update = JSON.parse(options.content) as Parameters<BlocksEndpoint['update']>[1];

          const block = await blocksEndpoint.update(blockId, update);
          const output = formatOutput(block, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  blocks
    .command('delete <block-id>')
    .description('Delete a block')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (blockId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const blocksEndpoint = new BlocksEndpoint(client);

        const block = await blocksEndpoint.delete(blockId);
        const output = formatOutput(block, options.format as OutputFormat);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  return blocks;
}
