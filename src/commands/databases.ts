import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { DatabasesEndpoint, type QueryDataSourceOptions } from '../api/endpoints/databases.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat, type TableColumn } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';
import { createRichText, Parent, Icon, FileObject, extractPlainText, type RichText } from '../api/types.js';

function parseParent(parentStr: string): Parent {
  if (parentStr.startsWith('page:')) {
    return { type: 'page_id', page_id: parentStr.slice(5) };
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

const pageColumns: TableColumn[] = [
  { key: 'id', header: 'ID', width: 38 },
  {
    key: 'properties.title',
    header: 'Title',
    width: 40,
    formatter: (v) => {
      if (!v) return '-';
      const prop = v as { title?: RichText[] };
      if (prop.title) {
        return extractPlainText(prop.title);
      }
      return '-';
    },
  },
  { key: 'created_time', header: 'Created', width: 22 },
  { key: 'last_edited_time', header: 'Last Edited', width: 22 },
];

export function createDatabasesCommand(): Command {
  const databases = new Command('databases').description('Manage Notion databases');

  databases
    .command('get <database-id>')
    .description('Retrieve a database by ID')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(async (databaseId: string, options: { format: string; apiKey?: string }) => {
      try {
        const config = loadConfig({ apiKey: options.apiKey });
        const client = createClient(config);
        const databasesEndpoint = new DatabasesEndpoint(client);

        const database = await databasesEndpoint.get(databaseId);
        const output = formatOutput(database, options.format as OutputFormat);
        console.log(output);
      } catch (error) {
        console.error(formatErrorForCli(error));
        process.exit(1);
      }
    });

  databases
    .command('create')
    .description('Create a new database')
    .requiredOption('--parent <parent>', 'Parent page (page:<id> or just <id>)')
    .requiredOption('--title <title>', 'Database title')
    .option('--properties <json>', 'Property schema as JSON')
    .option('--icon <icon>', 'Database icon (emoji or URL)')
    .option('--cover <url>', 'Cover image URL')
    .option('--inline', 'Create as inline database')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (options: {
        parent: string;
        title: string;
        properties?: string;
        icon?: string;
        cover?: string;
        inline?: boolean;
        format: string;
        apiKey?: string;
      }) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const databasesEndpoint = new DatabasesEndpoint(client);

          const parent = parseParent(options.parent);

          let properties: Record<string, unknown> = {
            Name: { title: {} },
          };
          if (options.properties) {
            properties = JSON.parse(options.properties) as Record<string, unknown>;
          }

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

          const database = await databasesEndpoint.create({
            parent,
            title: [createRichText(options.title)],
            properties: properties as Parameters<DatabasesEndpoint['create']>[0]['properties'],
            icon,
            cover,
            is_inline: options.inline,
          });

          const output = formatOutput(database, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  databases
    .command('update <database-id>')
    .description('Update a database')
    .option('--title <title>', 'New database title')
    .option('--description <description>', 'Database description')
    .option('--icon <icon>', 'Database icon (emoji or URL, use "null" to remove)')
    .option('--cover <url>', 'Cover image URL (use "null" to remove)')
    .option('--properties <json>', 'Property updates as JSON')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'json')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        databaseId: string,
        options: {
          title?: string;
          description?: string;
          icon?: string;
          cover?: string;
          properties?: string;
          format: string;
          apiKey?: string;
        }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const databasesEndpoint = new DatabasesEndpoint(client);

          const updateOptions: Parameters<DatabasesEndpoint['update']>[1] = {};

          if (options.title) {
            updateOptions.title = [createRichText(options.title)];
          }

          if (options.description) {
            updateOptions.description = [createRichText(options.description)];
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

          if (options.properties) {
            updateOptions.properties = JSON.parse(options.properties) as Parameters<
              DatabasesEndpoint['update']
            >[1]['properties'];
          }

          const database = await databasesEndpoint.update(databaseId, updateOptions);
          const output = formatOutput(database, options.format as OutputFormat);
          console.log(output);
        } catch (error) {
          console.error(formatErrorForCli(error));
          process.exit(1);
        }
      }
    );

  databases
    .command('query <data-source-id>')
    .description('Query a data source for pages')
    .option('--filter <json>', 'Filter as JSON')
    .option('--sort <json>', 'Sort criteria as JSON array')
    .option('--limit <number>', 'Maximum number of pages to return', '100')
    .option('--cursor <string>', 'Pagination cursor')
    .option('--filter-properties <props>', 'Comma-separated property IDs to include')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'table')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        dataSourceId: string,
        options: {
          filter?: string;
          sort?: string;
          limit: string;
          cursor?: string;
          filterProperties?: string;
          format: string;
          apiKey?: string;
        }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const databasesEndpoint = new DatabasesEndpoint(client);

          const queryOptions: QueryDataSourceOptions = {
            page_size: parseInt(options.limit, 10),
            start_cursor: options.cursor,
          };

          if (options.filter) {
            queryOptions.filter = JSON.parse(options.filter) as QueryDataSourceOptions['filter'];
          }

          if (options.sort) {
            queryOptions.sorts = JSON.parse(options.sort) as QueryDataSourceOptions['sorts'];
          }

          if (options.filterProperties) {
            queryOptions.filter_properties = options.filterProperties.split(',');
          }

          const response = await databasesEndpoint.queryDataSource(dataSourceId, queryOptions);

          const pagesWithTitle = response.results.map((page) => {
            const titleProp = Object.values(page.properties).find(
              (p) => p.type === 'title'
            );
            return {
              ...page,
              title: titleProp && 'title' in titleProp ? extractPlainText(titleProp.title) : '-',
            };
          });

          const output = formatOutput(pagesWithTitle, options.format as OutputFormat, pageColumns);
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

  return databases;
}
