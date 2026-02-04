import { z } from 'zod';

// ============================================================================
// Base Types
// ============================================================================

export const ColorSchema = z.enum([
  'default',
  'gray',
  'brown',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
  'red',
  'gray_background',
  'brown_background',
  'orange_background',
  'yellow_background',
  'green_background',
  'blue_background',
  'purple_background',
  'pink_background',
  'red_background',
]);

export type Color = z.infer<typeof ColorSchema>;

export const AnnotationsSchema = z.object({
  bold: z.boolean(),
  italic: z.boolean(),
  strikethrough: z.boolean(),
  underline: z.boolean(),
  code: z.boolean(),
  color: ColorSchema,
});

export type Annotations = z.infer<typeof AnnotationsSchema>;

// ============================================================================
// File Objects
// ============================================================================

export const NotionFileSchema = z.object({
  url: z.string(),
  expiry_time: z.string().optional(),
});

export const ExternalFileSchema = z.object({
  url: z.string(),
});

export const FileUploadReferenceSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
});

export const FileObjectSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('file'),
    file: NotionFileSchema,
    name: z.string().optional(),
  }),
  z.object({
    type: z.literal('external'),
    external: ExternalFileSchema,
    name: z.string().optional(),
  }),
  z.object({
    type: z.literal('file_upload'),
    file_upload: FileUploadReferenceSchema,
    name: z.string().optional(),
  }),
]);

export type FileObject = z.infer<typeof FileObjectSchema>;

// ============================================================================
// Emoji Object
// ============================================================================

export const EmojiSchema = z.object({
  type: z.literal('emoji'),
  emoji: z.string(),
});

export type Emoji = z.infer<typeof EmojiSchema>;

export const IconSchema = z.union([FileObjectSchema, EmojiSchema]);

export type Icon = z.infer<typeof IconSchema>;

// ============================================================================
// User Objects
// ============================================================================

export const PartialUserSchema = z.object({
  object: z.literal('user'),
  id: z.string(),
});

export type PartialUser = z.infer<typeof PartialUserSchema>;

export const PersonUserSchema = z.object({
  object: z.literal('user'),
  id: z.string(),
  type: z.literal('person'),
  name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  person: z.object({
    email: z.string().optional(),
  }),
});

export const BotUserSchema = z.object({
  object: z.literal('user'),
  id: z.string(),
  type: z.literal('bot'),
  name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  bot: z.object({
    owner: z.object({
      type: z.enum(['workspace', 'user']),
      workspace: z.boolean().optional(),
      user: PartialUserSchema.optional(),
    }).optional(),
    workspace_name: z.string().nullable().optional(),
  }),
});

export const UserSchema = z.discriminatedUnion('type', [PersonUserSchema, BotUserSchema]);

export type User = z.infer<typeof UserSchema>;

// ============================================================================
// Parent Objects
// ============================================================================

export const DatabaseParentSchema = z.object({
  type: z.literal('database_id'),
  database_id: z.string(),
});

export const DataSourceParentSchema = z.object({
  type: z.literal('data_source_id'),
  data_source_id: z.string(),
  database_id: z.string(),
});

export const PageParentSchema = z.object({
  type: z.literal('page_id'),
  page_id: z.string(),
});

export const WorkspaceParentSchema = z.object({
  type: z.literal('workspace'),
  workspace: z.literal(true),
});

export const BlockParentSchema = z.object({
  type: z.literal('block_id'),
  block_id: z.string(),
});

export const ParentSchema = z.discriminatedUnion('type', [
  DatabaseParentSchema,
  DataSourceParentSchema,
  PageParentSchema,
  WorkspaceParentSchema,
  BlockParentSchema,
]);

export type Parent = z.infer<typeof ParentSchema>;

// ============================================================================
// Rich Text Objects
// ============================================================================

export const TextContentSchema = z.object({
  content: z.string(),
  link: z
    .object({
      url: z.string(),
    })
    .nullable()
    .optional(),
});

export const TextRichTextSchema = z.object({
  type: z.literal('text'),
  text: TextContentSchema,
  annotations: AnnotationsSchema.optional(),
  plain_text: z.string().optional(),
  href: z.string().nullable().optional(),
});

export const EquationRichTextSchema = z.object({
  type: z.literal('equation'),
  equation: z.object({
    expression: z.string(),
  }),
  annotations: AnnotationsSchema.optional(),
  plain_text: z.string().optional(),
  href: z.string().nullable().optional(),
});

export const DateMentionSchema = z.object({
  start: z.string(),
  end: z.string().nullable().optional(),
  time_zone: z.string().nullable().optional(),
});

export const MentionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('user'),
    user: PartialUserSchema,
  }),
  z.object({
    type: z.literal('page'),
    page: z.object({ id: z.string() }),
  }),
  z.object({
    type: z.literal('database'),
    database: z.object({ id: z.string() }),
  }),
  z.object({
    type: z.literal('date'),
    date: DateMentionSchema,
  }),
  z.object({
    type: z.literal('link_preview'),
    link_preview: z.object({ url: z.string() }),
  }),
  z.object({
    type: z.literal('template_mention'),
    template_mention: z.union([
      z.object({
        type: z.literal('template_mention_date'),
        template_mention_date: z.enum(['today', 'now']),
      }),
      z.object({
        type: z.literal('template_mention_user'),
        template_mention_user: z.literal('me'),
      }),
    ]),
  }),
]);

export const MentionRichTextSchema = z.object({
  type: z.literal('mention'),
  mention: MentionSchema,
  annotations: AnnotationsSchema.optional(),
  plain_text: z.string().optional(),
  href: z.string().nullable().optional(),
});

export const RichTextSchema = z.discriminatedUnion('type', [
  TextRichTextSchema,
  EquationRichTextSchema,
  MentionRichTextSchema,
]);

export type RichText = z.infer<typeof RichTextSchema>;

// ============================================================================
// Date Object
// ============================================================================

export const DateObjectSchema = z.object({
  start: z.string(),
  end: z.string().nullable().optional(),
  time_zone: z.string().nullable().optional(),
});

export type DateObject = z.infer<typeof DateObjectSchema>;

// ============================================================================
// Select/Multi-Select Option
// ============================================================================

export const SelectOptionSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  color: z.string().optional(),
  description: z.string().nullable().optional(),
});

export type SelectOption = z.infer<typeof SelectOptionSchema>;

// ============================================================================
// Property Configurations (Database Schema)
// ============================================================================

export const TitlePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('title'),
  title: z.object({}),
});

export const RichTextPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('rich_text'),
  rich_text: z.object({}),
});

export const NumberPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('number'),
  number: z.object({
    format: z.string(),
  }),
});

export const SelectPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('select'),
  select: z.object({
    options: z.array(SelectOptionSchema),
  }),
});

export const MultiSelectPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('multi_select'),
  multi_select: z.object({
    options: z.array(SelectOptionSchema),
  }),
});

export const StatusPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('status'),
  status: z.object({
    options: z.array(SelectOptionSchema),
    groups: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        color: z.string(),
        option_ids: z.array(z.string()),
      })
    ),
  }),
});

export const DatePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('date'),
  date: z.object({}),
});

export const PeoplePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('people'),
  people: z.object({}),
});

export const FilesPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('files'),
  files: z.object({}),
});

export const CheckboxPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('checkbox'),
  checkbox: z.object({}),
});

export const UrlPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('url'),
  url: z.object({}),
});

export const EmailPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('email'),
  email: z.object({}),
});

export const PhoneNumberPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('phone_number'),
  phone_number: z.object({}),
});

export const FormulaPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('formula'),
  formula: z.object({
    expression: z.string(),
  }),
});

export const RelationPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('relation'),
  relation: z.object({
    database_id: z.string(),
    type: z.enum(['single_property', 'dual_property']),
    single_property: z.object({}).optional(),
    dual_property: z
      .object({
        synced_property_name: z.string(),
        synced_property_id: z.string(),
      })
      .optional(),
  }),
});

export const RollupPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('rollup'),
  rollup: z.object({
    relation_property_name: z.string(),
    relation_property_id: z.string(),
    rollup_property_name: z.string(),
    rollup_property_id: z.string(),
    function: z.string(),
  }),
});

export const CreatedTimePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('created_time'),
  created_time: z.object({}),
});

export const CreatedByPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('created_by'),
  created_by: z.object({}),
});

export const LastEditedTimePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('last_edited_time'),
  last_edited_time: z.object({}),
});

export const LastEditedByPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('last_edited_by'),
  last_edited_by: z.object({}),
});

export const UniqueIdPropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('unique_id'),
  unique_id: z.object({
    prefix: z.string().nullable().optional(),
  }),
});

export const PlacePropertyConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.literal('place'),
  place: z.object({}),
});

export const PropertyConfigSchema = z.discriminatedUnion('type', [
  TitlePropertyConfigSchema,
  RichTextPropertyConfigSchema,
  NumberPropertyConfigSchema,
  SelectPropertyConfigSchema,
  MultiSelectPropertyConfigSchema,
  StatusPropertyConfigSchema,
  DatePropertyConfigSchema,
  PeoplePropertyConfigSchema,
  FilesPropertyConfigSchema,
  CheckboxPropertyConfigSchema,
  UrlPropertyConfigSchema,
  EmailPropertyConfigSchema,
  PhoneNumberPropertyConfigSchema,
  FormulaPropertyConfigSchema,
  RelationPropertyConfigSchema,
  RollupPropertyConfigSchema,
  CreatedTimePropertyConfigSchema,
  CreatedByPropertyConfigSchema,
  LastEditedTimePropertyConfigSchema,
  LastEditedByPropertyConfigSchema,
  UniqueIdPropertyConfigSchema,
  PlacePropertyConfigSchema,
]);

export type PropertyConfig = z.infer<typeof PropertyConfigSchema>;

// ============================================================================
// Page Property Values
// ============================================================================

export const TitlePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('title'),
  title: z.array(RichTextSchema),
});

export const RichTextPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('rich_text'),
  rich_text: z.array(RichTextSchema),
});

export const NumberPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('number'),
  number: z.number().nullable(),
});

export const SelectPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('select'),
  select: SelectOptionSchema.nullable(),
});

export const MultiSelectPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('multi_select'),
  multi_select: z.array(SelectOptionSchema),
});

export const StatusPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('status'),
  status: SelectOptionSchema.nullable(),
});

export const DatePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('date'),
  date: DateObjectSchema.nullable(),
});

export const PeoplePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('people'),
  people: z.array(PartialUserSchema),
});

export const FilesPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('files'),
  files: z.array(FileObjectSchema),
});

export const CheckboxPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('checkbox'),
  checkbox: z.boolean(),
});

export const UrlPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('url'),
  url: z.string().nullable(),
});

export const EmailPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('email'),
  email: z.string().nullable(),
});

export const PhoneNumberPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('phone_number'),
  phone_number: z.string().nullable(),
});

export const FormulaPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('formula'),
  formula: z.union([
    z.object({ type: z.literal('string'), string: z.string().nullable() }),
    z.object({ type: z.literal('number'), number: z.number().nullable() }),
    z.object({ type: z.literal('boolean'), boolean: z.boolean().nullable() }),
    z.object({ type: z.literal('date'), date: DateObjectSchema.nullable() }),
  ]),
});

export const RelationPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('relation'),
  relation: z.array(z.object({ id: z.string() })),
  has_more: z.boolean().optional(),
});

export const RollupPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('rollup'),
  rollup: z.union([
    z.object({ type: z.literal('number'), number: z.number().nullable(), function: z.string() }),
    z.object({ type: z.literal('date'), date: DateObjectSchema.nullable(), function: z.string() }),
    z.object({ type: z.literal('array'), array: z.array(z.unknown()), function: z.string() }),
    z.object({
      type: z.literal('incomplete'),
      incomplete: z.object({}),
      function: z.string(),
    }),
    z.object({
      type: z.literal('unsupported'),
      unsupported: z.object({}),
      function: z.string(),
    }),
  ]),
});

export const CreatedTimePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('created_time'),
  created_time: z.string(),
});

export const CreatedByPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('created_by'),
  created_by: PartialUserSchema,
});

export const LastEditedTimePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('last_edited_time'),
  last_edited_time: z.string(),
});

export const LastEditedByPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('last_edited_by'),
  last_edited_by: PartialUserSchema,
});

export const UniqueIdPropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('unique_id'),
  unique_id: z.object({
    prefix: z.string().nullable().optional(),
    number: z.number(),
  }),
});

export const PlacePropertyValueSchema = z.object({
  id: z.string(),
  type: z.literal('place'),
  place: z
    .object({
      name: z.string().nullable().optional(),
      address: z.string().nullable().optional(),
      latitude: z.number().nullable().optional(),
      longitude: z.number().nullable().optional(),
    })
    .nullable(),
});

export const PropertyValueSchema = z.discriminatedUnion('type', [
  TitlePropertyValueSchema,
  RichTextPropertyValueSchema,
  NumberPropertyValueSchema,
  SelectPropertyValueSchema,
  MultiSelectPropertyValueSchema,
  StatusPropertyValueSchema,
  DatePropertyValueSchema,
  PeoplePropertyValueSchema,
  FilesPropertyValueSchema,
  CheckboxPropertyValueSchema,
  UrlPropertyValueSchema,
  EmailPropertyValueSchema,
  PhoneNumberPropertyValueSchema,
  FormulaPropertyValueSchema,
  RelationPropertyValueSchema,
  RollupPropertyValueSchema,
  CreatedTimePropertyValueSchema,
  CreatedByPropertyValueSchema,
  LastEditedTimePropertyValueSchema,
  LastEditedByPropertyValueSchema,
  UniqueIdPropertyValueSchema,
  PlacePropertyValueSchema,
]);

export type PropertyValue = z.infer<typeof PropertyValueSchema>;

// ============================================================================
// Block Types
// ============================================================================

const BaseBlockSchema = z.object({
  object: z.literal('block'),
  id: z.string(),
  parent: ParentSchema.optional(),
  created_time: z.string().optional(),
  last_edited_time: z.string().optional(),
  created_by: PartialUserSchema.optional(),
  last_edited_by: PartialUserSchema.optional(),
  has_children: z.boolean().optional(),
  archived: z.boolean().optional(),
  in_trash: z.boolean().optional(),
});

export const ParagraphBlockSchema = BaseBlockSchema.extend({
  type: z.literal('paragraph'),
  paragraph: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
  }),
});

export const Heading1BlockSchema = BaseBlockSchema.extend({
  type: z.literal('heading_1'),
  heading_1: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
    is_toggleable: z.boolean().optional(),
  }),
});

export const Heading2BlockSchema = BaseBlockSchema.extend({
  type: z.literal('heading_2'),
  heading_2: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
    is_toggleable: z.boolean().optional(),
  }),
});

export const Heading3BlockSchema = BaseBlockSchema.extend({
  type: z.literal('heading_3'),
  heading_3: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
    is_toggleable: z.boolean().optional(),
  }),
});

export const BulletedListItemBlockSchema = BaseBlockSchema.extend({
  type: z.literal('bulleted_list_item'),
  bulleted_list_item: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
  }),
});

export const NumberedListItemBlockSchema = BaseBlockSchema.extend({
  type: z.literal('numbered_list_item'),
  numbered_list_item: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
  }),
});

export const ToDoBlockSchema = BaseBlockSchema.extend({
  type: z.literal('to_do'),
  to_do: z.object({
    rich_text: z.array(RichTextSchema),
    checked: z.boolean(),
    color: ColorSchema.optional(),
  }),
});

export const ToggleBlockSchema = BaseBlockSchema.extend({
  type: z.literal('toggle'),
  toggle: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
  }),
});

export const QuoteBlockSchema = BaseBlockSchema.extend({
  type: z.literal('quote'),
  quote: z.object({
    rich_text: z.array(RichTextSchema),
    color: ColorSchema.optional(),
  }),
});

export const CalloutBlockSchema = BaseBlockSchema.extend({
  type: z.literal('callout'),
  callout: z.object({
    rich_text: z.array(RichTextSchema),
    icon: IconSchema.optional(),
    color: ColorSchema.optional(),
  }),
});

export const CodeBlockSchema = BaseBlockSchema.extend({
  type: z.literal('code'),
  code: z.object({
    rich_text: z.array(RichTextSchema),
    language: z.string(),
    caption: z.array(RichTextSchema).optional(),
  }),
});

export const EquationBlockSchema = BaseBlockSchema.extend({
  type: z.literal('equation'),
  equation: z.object({
    expression: z.string(),
  }),
});

export const DividerBlockSchema = BaseBlockSchema.extend({
  type: z.literal('divider'),
  divider: z.object({}),
});

export const TableOfContentsBlockSchema = BaseBlockSchema.extend({
  type: z.literal('table_of_contents'),
  table_of_contents: z.object({
    color: ColorSchema.optional(),
  }),
});

export const BreadcrumbBlockSchema = BaseBlockSchema.extend({
  type: z.literal('breadcrumb'),
  breadcrumb: z.object({}),
});

export const ColumnListBlockSchema = BaseBlockSchema.extend({
  type: z.literal('column_list'),
  column_list: z.object({}),
});

export const ColumnBlockSchema = BaseBlockSchema.extend({
  type: z.literal('column'),
  column: z.object({}),
});

export const TableBlockSchema = BaseBlockSchema.extend({
  type: z.literal('table'),
  table: z.object({
    table_width: z.number(),
    has_column_header: z.boolean(),
    has_row_header: z.boolean(),
  }),
});

export const TableRowBlockSchema = BaseBlockSchema.extend({
  type: z.literal('table_row'),
  table_row: z.object({
    cells: z.array(z.array(RichTextSchema)),
  }),
});

export const ImageBlockSchema = BaseBlockSchema.extend({
  type: z.literal('image'),
  image: FileObjectSchema.and(
    z.object({
      caption: z.array(RichTextSchema).optional(),
    })
  ),
});

export const VideoBlockSchema = BaseBlockSchema.extend({
  type: z.literal('video'),
  video: FileObjectSchema.and(
    z.object({
      caption: z.array(RichTextSchema).optional(),
    })
  ),
});

export const AudioBlockSchema = BaseBlockSchema.extend({
  type: z.literal('audio'),
  audio: FileObjectSchema.and(
    z.object({
      caption: z.array(RichTextSchema).optional(),
    })
  ),
});

export const FileBlockSchema = BaseBlockSchema.extend({
  type: z.literal('file'),
  file: FileObjectSchema.and(
    z.object({
      caption: z.array(RichTextSchema).optional(),
    })
  ),
});

export const PdfBlockSchema = BaseBlockSchema.extend({
  type: z.literal('pdf'),
  pdf: FileObjectSchema.and(
    z.object({
      caption: z.array(RichTextSchema).optional(),
    })
  ),
});

export const BookmarkBlockSchema = BaseBlockSchema.extend({
  type: z.literal('bookmark'),
  bookmark: z.object({
    url: z.string(),
    caption: z.array(RichTextSchema).optional(),
  }),
});

export const EmbedBlockSchema = BaseBlockSchema.extend({
  type: z.literal('embed'),
  embed: z.object({
    url: z.string(),
    caption: z.array(RichTextSchema).optional(),
  }),
});

export const ChildPageBlockSchema = BaseBlockSchema.extend({
  type: z.literal('child_page'),
  child_page: z.object({
    title: z.string(),
  }),
});

export const ChildDatabaseBlockSchema = BaseBlockSchema.extend({
  type: z.literal('child_database'),
  child_database: z.object({
    title: z.string(),
  }),
});

export const LinkPreviewBlockSchema = BaseBlockSchema.extend({
  type: z.literal('link_preview'),
  link_preview: z.object({
    url: z.string(),
  }),
});

export const LinkToPageBlockSchema = BaseBlockSchema.extend({
  type: z.literal('link_to_page'),
  link_to_page: z.union([
    z.object({ type: z.literal('page_id'), page_id: z.string() }),
    z.object({ type: z.literal('database_id'), database_id: z.string() }),
    z.object({ type: z.literal('comment_id'), comment_id: z.string() }),
  ]),
});

export const SyncedBlockSchema = BaseBlockSchema.extend({
  type: z.literal('synced_block'),
  synced_block: z.object({
    synced_from: z
      .object({
        type: z.literal('block_id'),
        block_id: z.string(),
      })
      .nullable(),
  }),
});

export const TemplateBlockSchema = BaseBlockSchema.extend({
  type: z.literal('template'),
  template: z.object({
    rich_text: z.array(RichTextSchema),
  }),
});

export const UnsupportedBlockSchema = BaseBlockSchema.extend({
  type: z.literal('unsupported'),
  unsupported: z.object({}),
});

export const BlockSchema = z.discriminatedUnion('type', [
  ParagraphBlockSchema,
  Heading1BlockSchema,
  Heading2BlockSchema,
  Heading3BlockSchema,
  BulletedListItemBlockSchema,
  NumberedListItemBlockSchema,
  ToDoBlockSchema,
  ToggleBlockSchema,
  QuoteBlockSchema,
  CalloutBlockSchema,
  CodeBlockSchema,
  EquationBlockSchema,
  DividerBlockSchema,
  TableOfContentsBlockSchema,
  BreadcrumbBlockSchema,
  ColumnListBlockSchema,
  ColumnBlockSchema,
  TableBlockSchema,
  TableRowBlockSchema,
  ImageBlockSchema,
  VideoBlockSchema,
  AudioBlockSchema,
  FileBlockSchema,
  PdfBlockSchema,
  BookmarkBlockSchema,
  EmbedBlockSchema,
  ChildPageBlockSchema,
  ChildDatabaseBlockSchema,
  LinkPreviewBlockSchema,
  LinkToPageBlockSchema,
  SyncedBlockSchema,
  TemplateBlockSchema,
  UnsupportedBlockSchema,
]);

export type Block = z.infer<typeof BlockSchema>;

// ============================================================================
// Page Object
// ============================================================================

export const PageSchema = z.object({
  object: z.literal('page'),
  id: z.string(),
  created_time: z.string(),
  last_edited_time: z.string(),
  created_by: PartialUserSchema,
  last_edited_by: PartialUserSchema,
  cover: FileObjectSchema.nullable().optional(),
  icon: IconSchema.nullable().optional(),
  parent: ParentSchema,
  archived: z.boolean(),
  in_trash: z.boolean(),
  properties: z.record(z.string(), PropertyValueSchema),
  url: z.string(),
  public_url: z.string().nullable().optional(),
});

export type Page = z.infer<typeof PageSchema>;

// ============================================================================
// Data Source Object
// ============================================================================

export const DataSourceSchema = z.object({
  object: z.literal('data_source'),
  id: z.string(),
  parent: z.object({
    type: z.literal('database_id'),
    database_id: z.string(),
  }),
  properties: z.record(z.string(), PropertyConfigSchema),
  title: z.array(RichTextSchema).optional(),
  description: z.array(RichTextSchema).optional(),
  icon: IconSchema.nullable().optional(),
  created_time: z.string().optional(),
  last_edited_time: z.string().optional(),
  archived: z.boolean().optional(),
  in_trash: z.boolean().optional(),
});

export type DataSource = z.infer<typeof DataSourceSchema>;

// ============================================================================
// Database Object
// ============================================================================

export const DatabaseSchema = z.object({
  object: z.literal('database'),
  id: z.string(),
  data_sources: z.array(DataSourceSchema).optional(),
  title: z.array(RichTextSchema),
  description: z.array(RichTextSchema),
  created_time: z.string(),
  last_edited_time: z.string(),
  created_by: PartialUserSchema,
  last_edited_by: PartialUserSchema,
  cover: FileObjectSchema.nullable().optional(),
  icon: IconSchema.nullable().optional(),
  parent: ParentSchema,
  url: z.string(),
  is_inline: z.boolean(),
  archived: z.boolean(),
  in_trash: z.boolean(),
  public_url: z.string().nullable().optional(),
  properties: z.record(z.string(), PropertyConfigSchema).optional(),
});

export type Database = z.infer<typeof DatabaseSchema>;

// ============================================================================
// Comment Object
// ============================================================================

export const CommentSchema = z.object({
  object: z.literal('comment'),
  id: z.string(),
  parent: z.union([
    z.object({ type: z.literal('page_id'), page_id: z.string() }),
    z.object({ type: z.literal('block_id'), block_id: z.string() }),
  ]),
  discussion_id: z.string(),
  created_time: z.string(),
  last_edited_time: z.string(),
  created_by: PartialUserSchema,
  rich_text: z.array(RichTextSchema),
});

export type Comment = z.infer<typeof CommentSchema>;

// ============================================================================
// File Upload Object
// ============================================================================

export const FileUploadSchema = z.object({
  object: z.literal('file_upload'),
  id: z.string(),
  created_time: z.string(),
  status: z.enum(['uploaded', 'in_progress', 'expired']),
  file: z
    .object({
      url: z.string(),
      expiry_time: z.string(),
    })
    .optional(),
  filename: z.string().optional(),
  file_size: z.number().optional(),
});

export type FileUpload = z.infer<typeof FileUploadSchema>;

// ============================================================================
// Pagination
// ============================================================================

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    object: z.literal('list'),
    results: z.array(itemSchema),
    next_cursor: z.string().nullable(),
    has_more: z.boolean(),
    type: z.string().optional(),
  });

export type PaginatedResponse<T> = {
  object: 'list';
  results: T[];
  next_cursor: string | null;
  has_more: boolean;
  type?: string;
};

// ============================================================================
// Search Results
// ============================================================================

export const SearchResultSchema = z.union([PageSchema, DataSourceSchema]);

export type SearchResult = z.infer<typeof SearchResultSchema>;

// ============================================================================
// Filter Types
// ============================================================================

export const PropertyFilterSchema = z.object({
  property: z.string(),
  title: z
    .object({
      equals: z.string().optional(),
      does_not_equal: z.string().optional(),
      contains: z.string().optional(),
      does_not_contain: z.string().optional(),
      starts_with: z.string().optional(),
      ends_with: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  rich_text: z
    .object({
      equals: z.string().optional(),
      does_not_equal: z.string().optional(),
      contains: z.string().optional(),
      does_not_contain: z.string().optional(),
      starts_with: z.string().optional(),
      ends_with: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  number: z
    .object({
      equals: z.number().optional(),
      does_not_equal: z.number().optional(),
      greater_than: z.number().optional(),
      less_than: z.number().optional(),
      greater_than_or_equal_to: z.number().optional(),
      less_than_or_equal_to: z.number().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  checkbox: z
    .object({
      equals: z.boolean().optional(),
      does_not_equal: z.boolean().optional(),
    })
    .optional(),
  select: z
    .object({
      equals: z.string().optional(),
      does_not_equal: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  multi_select: z
    .object({
      contains: z.string().optional(),
      does_not_contain: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  status: z
    .object({
      equals: z.string().optional(),
      does_not_equal: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  date: z
    .object({
      equals: z.string().optional(),
      before: z.string().optional(),
      after: z.string().optional(),
      on_or_before: z.string().optional(),
      on_or_after: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
      past_week: z.object({}).optional(),
      past_month: z.object({}).optional(),
      past_year: z.object({}).optional(),
      this_week: z.object({}).optional(),
      next_week: z.object({}).optional(),
      next_month: z.object({}).optional(),
      next_year: z.object({}).optional(),
    })
    .optional(),
  people: z
    .object({
      contains: z.string().optional(),
      does_not_contain: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  files: z
    .object({
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
  relation: z
    .object({
      contains: z.string().optional(),
      does_not_contain: z.string().optional(),
      is_empty: z.boolean().optional(),
      is_not_empty: z.boolean().optional(),
    })
    .optional(),
});

export type PropertyFilter = z.infer<typeof PropertyFilterSchema>;

export interface CompoundFilter {
  and?: (PropertyFilter | CompoundFilter)[];
  or?: (PropertyFilter | CompoundFilter)[];
}

export type Filter = PropertyFilter | CompoundFilter;

export const SortSchema = z.object({
  property: z.string().optional(),
  timestamp: z.enum(['created_time', 'last_edited_time']).optional(),
  direction: z.enum(['ascending', 'descending']),
});

export type Sort = z.infer<typeof SortSchema>;

// ============================================================================
// Utility Types
// ============================================================================

export function createRichText(content: string): RichText {
  return {
    type: 'text',
    text: { content },
  };
}

export function extractPlainText(richText: RichText[]): string {
  return richText.map((rt) => rt.plain_text ?? ('text' in rt ? rt.text.content : '')).join('');
}
