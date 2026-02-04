import { describe, it, expect } from 'vitest';
import { FilterBuilder, SortBuilder, filter, sort } from '../../../src/utils/filter-builder.js';

describe('FilterBuilder', () => {
  describe('single filters', () => {
    it('should build title filter', () => {
      const result = filter().title('Name', { contains: 'test' }).build();
      expect(result).toEqual({
        property: 'Name',
        title: { contains: 'test' },
      });
    });

    it('should build rich_text filter', () => {
      const result = filter().richText('Description', { is_not_empty: true }).build();
      expect(result).toEqual({
        property: 'Description',
        rich_text: { is_not_empty: true },
      });
    });

    it('should build number filter', () => {
      const result = filter().number('Price', { greater_than: 100 }).build();
      expect(result).toEqual({
        property: 'Price',
        number: { greater_than: 100 },
      });
    });

    it('should build checkbox filter', () => {
      const result = filter().checkbox('Active', { equals: true }).build();
      expect(result).toEqual({
        property: 'Active',
        checkbox: { equals: true },
      });
    });

    it('should build select filter', () => {
      const result = filter().select('Status', { equals: 'Done' }).build();
      expect(result).toEqual({
        property: 'Status',
        select: { equals: 'Done' },
      });
    });

    it('should build multi_select filter', () => {
      const result = filter().multiSelect('Tags', { contains: 'urgent' }).build();
      expect(result).toEqual({
        property: 'Tags',
        multi_select: { contains: 'urgent' },
      });
    });

    it('should build status filter', () => {
      const result = filter().status('Status', { equals: 'In Progress' }).build();
      expect(result).toEqual({
        property: 'Status',
        status: { equals: 'In Progress' },
      });
    });

    it('should build date filter', () => {
      const result = filter().date('Due Date', { after: '2024-01-01' }).build();
      expect(result).toEqual({
        property: 'Due Date',
        date: { after: '2024-01-01' },
      });
    });

    it('should build date filter with relative date', () => {
      const result = filter().date('Due Date', { past_week: {} }).build();
      expect(result).toEqual({
        property: 'Due Date',
        date: { past_week: {} },
      });
    });

    it('should build people filter', () => {
      const result = filter().people('Assignee', { contains: 'user-id' }).build();
      expect(result).toEqual({
        property: 'Assignee',
        people: { contains: 'user-id' },
      });
    });

    it('should build files filter', () => {
      const result = filter().files('Attachments', { is_not_empty: true }).build();
      expect(result).toEqual({
        property: 'Attachments',
        files: { is_not_empty: true },
      });
    });

    it('should build relation filter', () => {
      const result = filter().relation('Projects', { contains: 'page-id' }).build();
      expect(result).toEqual({
        property: 'Projects',
        relation: { contains: 'page-id' },
      });
    });
  });

  describe('compound filters', () => {
    it('should build AND filter with multiple conditions', () => {
      const result = filter()
        .select('Status', { equals: 'Done' })
        .checkbox('Active', { equals: true })
        .build();

      expect(result).toEqual({
        and: [
          { property: 'Status', select: { equals: 'Done' } },
          { property: 'Active', checkbox: { equals: true } },
        ],
      });
    });

    it('should return empty object for no filters', () => {
      const result = filter().build();
      expect(result).toEqual({});
    });

    it('should build OR filter using static method', () => {
      const f1 = filter().select('Status', { equals: 'Done' }).build();
      const f2 = filter().select('Status', { equals: 'In Progress' }).build();
      const result = FilterBuilder.or(f1, f2);

      expect(result).toEqual({
        or: [
          { property: 'Status', select: { equals: 'Done' } },
          { property: 'Status', select: { equals: 'In Progress' } },
        ],
      });
    });

    it('should build AND filter using static method', () => {
      const f1 = filter().checkbox('Active', { equals: true }).build();
      const f2 = filter().number('Price', { greater_than: 0 }).build();
      const result = FilterBuilder.and(f1, f2);

      expect(result).toEqual({
        and: [
          { property: 'Active', checkbox: { equals: true } },
          { property: 'Price', number: { greater_than: 0 } },
        ],
      });
    });
  });
});

describe('SortBuilder', () => {
  it('should build property sort', () => {
    const result = sort().property('Name', 'ascending').build();
    expect(result).toEqual([{ property: 'Name', direction: 'ascending' }]);
  });

  it('should build created_time sort', () => {
    const result = sort().createdTime('descending').build();
    expect(result).toEqual([{ timestamp: 'created_time', direction: 'descending' }]);
  });

  it('should build last_edited_time sort', () => {
    const result = sort().lastEditedTime('ascending').build();
    expect(result).toEqual([{ timestamp: 'last_edited_time', direction: 'ascending' }]);
  });

  it('should build multiple sorts', () => {
    const result = sort()
      .property('Status', 'ascending')
      .lastEditedTime('descending')
      .build();

    expect(result).toEqual([
      { property: 'Status', direction: 'ascending' },
      { timestamp: 'last_edited_time', direction: 'descending' },
    ]);
  });

  it('should return empty array for no sorts', () => {
    const result = sort().build();
    expect(result).toEqual([]);
  });
});
