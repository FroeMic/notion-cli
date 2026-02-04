import { Command } from 'commander';
import { createClient } from '../api/client.js';
import { SearchEndpoint } from '../api/endpoints/search.js';
import { loadConfig } from '../utils/config.js';
import { formatOutput, OutputFormat, type TableColumn } from '../formatters/index.js';
import { formatErrorForCli } from '../api/errors.js';
import { extractPlainText, type RichText } from '../api/types.js';

const searchColumns: TableColumn[] = [
  { key: 'object', header: 'Type', width: 12 },
  { key: 'id', header: 'ID', width: 38 },
  {
    key: 'title',
    header: 'Title',
    width: 40,
    formatter: (v) => {
      if (!v) return '-';
      if (Array.isArray(v)) {
        return extractPlainText(v as RichText[]);
      }
      return String(v);
    },
  },
  { key: 'last_edited_time', header: 'Last Edited', width: 22 },
];

export function createSearchCommand(): Command {
  const search = new Command('search')
    .description('Search for pages and databases in Notion')
    .argument('[query]', 'Search query')
    .option('--filter <type>', 'Filter by type (page, database)')
    .option('--sort <direction>', 'Sort direction (ascending, descending)', 'descending')
    .option('--limit <number>', 'Maximum number of results', '20')
    .option('--cursor <string>', 'Pagination cursor')
    .option('-f, --format <format>', 'Output format (json, table, csv)', 'table')
    .option('--api-key <key>', 'Notion API key (overrides NOTION_API_KEY)')
    .action(
      async (
        query: string | undefined,
        options: {
          filter?: string;
          sort: string;
          limit: string;
          cursor?: string;
          format: string;
          apiKey?: string;
        }
      ) => {
        try {
          const config = loadConfig({ apiKey: options.apiKey });
          const client = createClient(config);
          const searchEndpoint = new SearchEndpoint(client);

          const searchOptions: Parameters<SearchEndpoint['search']>[0] = {
            page_size: parseInt(options.limit, 10),
            start_cursor: options.cursor,
          };

          if (query) {
            searchOptions.query = query;
          }

          if (options.filter === 'page' || options.filter === 'database') {
            searchOptions.filter = {
              property: 'object',
              value: options.filter,
            };
          }

          if (options.sort === 'ascending' || options.sort === 'descending') {
            searchOptions.sort = {
              direction: options.sort,
              timestamp: 'last_edited_time',
            };
          }

          const response = await searchEndpoint.search(searchOptions);

          const resultsWithTitle = response.results.map((result) => {
            const obj = result as Record<string, unknown>;
            return {
              ...obj,
              title: obj['title'] ?? (obj['properties'] as Record<string, unknown>)?.['title'],
            };
          });

          const output = formatOutput(
            resultsWithTitle,
            options.format as OutputFormat,
            searchColumns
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

  return search;
}
