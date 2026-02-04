import { Filter, PropertyFilter, CompoundFilter, Sort } from '../api/types.js';

type TextFilterCondition = {
  equals?: string;
  does_not_equal?: string;
  contains?: string;
  does_not_contain?: string;
  starts_with?: string;
  ends_with?: string;
  is_empty?: boolean;
  is_not_empty?: boolean;
};

type NumberFilterCondition = {
  equals?: number;
  does_not_equal?: number;
  greater_than?: number;
  less_than?: number;
  greater_than_or_equal_to?: number;
  less_than_or_equal_to?: number;
  is_empty?: boolean;
  is_not_empty?: boolean;
};

type CheckboxFilterCondition = {
  equals?: boolean;
  does_not_equal?: boolean;
};

type SelectFilterCondition = {
  equals?: string;
  does_not_equal?: string;
  is_empty?: boolean;
  is_not_empty?: boolean;
};

type MultiSelectFilterCondition = {
  contains?: string;
  does_not_contain?: string;
  is_empty?: boolean;
  is_not_empty?: boolean;
};

type DateFilterCondition = {
  equals?: string;
  before?: string;
  after?: string;
  on_or_before?: string;
  on_or_after?: string;
  is_empty?: boolean;
  is_not_empty?: boolean;
  past_week?: Record<string, never>;
  past_month?: Record<string, never>;
  past_year?: Record<string, never>;
  this_week?: Record<string, never>;
  next_week?: Record<string, never>;
  next_month?: Record<string, never>;
  next_year?: Record<string, never>;
};

type RelationFilterCondition = {
  contains?: string;
  does_not_contain?: string;
  is_empty?: boolean;
  is_not_empty?: boolean;
};

export class FilterBuilder {
  private filters: PropertyFilter[] = [];

  title(property: string, condition: TextFilterCondition): this {
    this.filters.push({ property, title: condition });
    return this;
  }

  richText(property: string, condition: TextFilterCondition): this {
    this.filters.push({ property, rich_text: condition });
    return this;
  }

  number(property: string, condition: NumberFilterCondition): this {
    this.filters.push({ property, number: condition });
    return this;
  }

  checkbox(property: string, condition: CheckboxFilterCondition): this {
    this.filters.push({ property, checkbox: condition });
    return this;
  }

  select(property: string, condition: SelectFilterCondition): this {
    this.filters.push({ property, select: condition });
    return this;
  }

  multiSelect(property: string, condition: MultiSelectFilterCondition): this {
    this.filters.push({ property, multi_select: condition });
    return this;
  }

  status(property: string, condition: SelectFilterCondition): this {
    this.filters.push({ property, status: condition });
    return this;
  }

  date(property: string, condition: DateFilterCondition): this {
    this.filters.push({ property, date: condition });
    return this;
  }

  people(property: string, condition: MultiSelectFilterCondition): this {
    this.filters.push({ property, people: condition });
    return this;
  }

  files(property: string, condition: { is_empty?: boolean; is_not_empty?: boolean }): this {
    this.filters.push({ property, files: condition });
    return this;
  }

  relation(property: string, condition: RelationFilterCondition): this {
    this.filters.push({ property, relation: condition });
    return this;
  }

  build(): Filter {
    if (this.filters.length === 0) {
      return {};
    }
    if (this.filters.length === 1 && this.filters[0]) {
      return this.filters[0];
    }
    return { and: this.filters };
  }

  static and(...filters: Filter[]): CompoundFilter {
    return { and: filters as (PropertyFilter | CompoundFilter)[] };
  }

  static or(...filters: Filter[]): CompoundFilter {
    return { or: filters as (PropertyFilter | CompoundFilter)[] };
  }
}

export class SortBuilder {
  private sorts: Sort[] = [];

  property(name: string, direction: 'ascending' | 'descending'): this {
    this.sorts.push({ property: name, direction });
    return this;
  }

  createdTime(direction: 'ascending' | 'descending'): this {
    this.sorts.push({ timestamp: 'created_time', direction });
    return this;
  }

  lastEditedTime(direction: 'ascending' | 'descending'): this {
    this.sorts.push({ timestamp: 'last_edited_time', direction });
    return this;
  }

  build(): Sort[] {
    return this.sorts;
  }
}

export function filter(): FilterBuilder {
  return new FilterBuilder();
}

export function sort(): SortBuilder {
  return new SortBuilder();
}
