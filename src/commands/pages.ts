import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { PagesEndpoint } from '../api/endpoints/pages.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';
import { createRichText, Parent, Icon, FileObject } from '../api/types.js';

function parseParent(parentStr: string): Parent {
  if (parentStr.startsWith('page:')) {
    return { type: 'page_id', page_id: parentStr.slice(5) };
  }
  if (parentStr.startsWith('database:')) {
    return { type: 'database_id', database_id: parentStr.slice(9) };
  }
  if (parentStr.startsWith('datasource:')) {
    const parts = parentStr.slice(11).split(',');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new Error('Data source parent format: datasource:<data_source_id>,<database_id>');
    }
    return {
      type: 'data_source_id',
      data_source_id: parts[0],
      database_id: parts[1],
    };
  }
  return { type: 'page_id', page_id: parentStr };
}

function parseIcon(iconStr: string): Icon {
  if (iconStr.startsWith('http://') || iconStr.startsWith('https://')) {
    return {
      type: 'external',
      external: { url: iconStr },
    };
  }
  return {
    type: 'emoji',
    emoji: iconStr,
  };
}

export function createPagesCommand(): Command {
  const pages = new Command('pages').description('Manage Notion pages');

  pages
    .command('get <page-id>')
    .description('Retrieve a page by ID')
    .option('--filter-properties <props>', 'Comma-separated property IDs to include')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        pageId: string,
        options: { filterProperties?: string; format: string; apiKey?: string }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const pagesEndpoint = new PagesEndpoint(client);

          const filterProperties = options.filterProperties?.split(',');
          const page = await pagesEndpoint.get(pageId, {
            filter_properties: filterProperties,
          });

          const output = formatOutput(page, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  pages
    .command('create')
    .description('Create a new page')
    .requiredOption('--parent <parent>', 'Parent page or database (page:<id> or database:<id>)')
    .requiredOption('--title <title>', 'Page title')
    .option('--properties <json>', 'Additional properties as JSON')
    .option('--icon <icon>', 'Page icon (emoji or URL)')
    .option('--cover <url>', 'Cover image URL')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (options: {
        parent: string;
        title: string;
        properties?: string;
        icon?: string;
        cover?: string;
        format: string;
        apiKey?: string;
      }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const pagesEndpoint = new PagesEndpoint(client);

          const parent = parseParent(options.parent);

          let properties: Record<string, unknown> = {};
          if (options.properties) {
            properties = JSON.parse(options.properties) as Record<string, unknown>;
          }

          properties['title'] = { title: [createRichText(options.title)] };

          let icon: Icon | undefined;
          if (options.icon) {
            icon = parseIcon(options.icon);
          }

          let cover: FileObject | undefined;
          if (options.cover) {
            cover = {
              type: 'external',
              external: { url: options.cover },
            };
          }

          const page = await pagesEndpoint.create({
            parent,
            properties: properties as Parameters<PagesEndpoint['create']>[0]['properties'],
            icon,
            cover,
          });

          const output = formatOutput(page, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  pages
    .command('update <page-id>')
    .description('Update a page')
    .option('--properties <json>', 'Properties to update as JSON')
    .option('--icon <icon>', 'Page icon (emoji or URL, use "null" to remove)')
    .option('--cover <url>', 'Cover image URL (use "null" to remove)')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        pageId: string,
        options: {
          properties?: string;
          icon?: string;
          cover?: string;
          format: string;
          apiKey?: string;
        }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const pagesEndpoint = new PagesEndpoint(client);

          const updateOptions: Parameters<PagesEndpoint['update']>[1] = {};

          if (options.properties) {
            updateOptions.properties = JSON.parse(options.properties) as Parameters<
              PagesEndpoint['update']
            >[1]['properties'];
          }

          if (options.icon !== undefined) {
            updateOptions.icon = options.icon === 'null' ? null : parseIcon(options.icon);
          }

          if (options.cover !== undefined) {
            updateOptions.cover =
              options.cover === 'null'
                ? null
                : {
                    type: 'external',
                    external: { url: options.cover },
                  };
          }

          const page = await pagesEndpoint.update(pageId, updateOptions);
          const output = formatOutput(page, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  pages
    .command('archive <page-id>')
    .description('Archive a page')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (pageId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const pagesEndpoint = new PagesEndpoint(client);

        const page = await pagesEndpoint.archive(pageId);
        const output = formatOutput(page, options.format as OutputFormat);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  pages
    .command('restore <page-id>')
    .description('Restore an archived page')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (pageId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const pagesEndpoint = new PagesEndpoint(client);

        const page = await pagesEndpoint.restore(pageId);
        const output = formatOutput(page, options.format as OutputFormat);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  pages
    .command('property <page-id> <property-id>')
    .description('Get a page property value')
    .option('--limit <number>', 'Maximum number of items (for paginated properties)', '100')
    .option('--cursor <string>', 'Pagination cursor')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        pageId: string,
        propertyId: string,
        options: { limit: string; cursor?: string; format: string; apiKey?: string }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const pagesEndpoint = new PagesEndpoint(client);

          const property = await pagesEndpoint.getProperty(pageId, propertyId, {
            page_size: parseInt(options.limit, 10),
            start_cursor: options.cursor,
          });

          const output = formatOutput(property, options.format as OutputFormat);
          console.log(output);

          if (property.has_more && property.next_cursor) {
            console.error(`\nMore results available. Use --cursor ${property.next_cursor}`);
          }
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  return pages;
}
