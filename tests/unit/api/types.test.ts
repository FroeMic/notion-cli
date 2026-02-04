import { describe, it, expect } from 'vitest';
import {
  UserSchema,
  PartialUserSchema,
  RichTextSchema,
  ParentSchema,
  FileObjectSchema,
  EmojiSchema,
  PageSchema,
  BlockSchema,
  PropertyValueSchema,
  createRichText,
  extractPlainText,
} from '../../../src/api/types.js';

describe('types', () => {
  describe('UserSchema', () => {
    it('should validate a person user', () => {
      const personUser = {
        object: 'user',
        id: 'user-123',
        type: 'person',
        name: 'John Doe',
        avatar_url: 'https://example.com/avatar.png',
        person: {
          email: 'john@example.com',
        },
      };
      const result = UserSchema.safeParse(personUser);
      expect(result.success).toBe(true);
    });

    it('should validate a bot user', () => {
      const botUser = {
        object: 'user',
        id: 'bot-123',
        type: 'bot',
        name: 'Test Bot',
        avatar_url: null,
        bot: {
          owner: { type: 'workspace', workspace: true },
          workspace_name: 'My Workspace',
        },
      };
      const result = UserSchema.safeParse(botUser);
      expect(result.success).toBe(true);
    });

    it('should reject invalid user', () => {
      const invalidUser = {
        object: 'user',
        id: 'user-123',
        type: 'invalid',
      };
      const result = UserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
    });
  });

  describe('PartialUserSchema', () => {
    it('should validate a partial user', () => {
      const partialUser = {
        object: 'user',
        id: 'user-123',
      };
      const result = PartialUserSchema.safeParse(partialUser);
      expect(result.success).toBe(true);
    });
  });

  describe('RichTextSchema', () => {
    it('should validate text rich text', () => {
      const textRichText = {
        type: 'text',
        text: {
          content: 'Hello, world!',
          link: null,
        },
        annotations: {
          bold: false,
          italic: false,
          strikethrough: false,
          underline: false,
          code: false,
          color: 'default',
        },
        plain_text: 'Hello, world!',
        href: null,
      };
      const result = RichTextSchema.safeParse(textRichText);
      expect(result.success).toBe(true);
    });

    it('should validate equation rich text', () => {
      const equationRichText = {
        type: 'equation',
        equation: {
          expression: 'E = mc^2',
        },
        plain_text: 'E = mc^2',
        href: null,
      };
      const result = RichTextSchema.safeParse(equationRichText);
      expect(result.success).toBe(true);
    });

    it('should validate mention rich text', () => {
      const mentionRichText = {
        type: 'mention',
        mention: {
          type: 'user',
          user: {
            object: 'user',
            id: 'user-123',
          },
        },
        plain_text: '@John',
        href: null,
      };
      const result = RichTextSchema.safeParse(mentionRichText);
      expect(result.success).toBe(true);
    });
  });

  describe('ParentSchema', () => {
    it('should validate database parent', () => {
      const parent = {
        type: 'database_id',
        database_id: 'db-123',
      };
      const result = ParentSchema.safeParse(parent);
      expect(result.success).toBe(true);
    });

    it('should validate data source parent', () => {
      const parent = {
        type: 'data_source_id',
        data_source_id: 'ds-123',
        database_id: 'db-123',
      };
      const result = ParentSchema.safeParse(parent);
      expect(result.success).toBe(true);
    });

    it('should validate page parent', () => {
      const parent = {
        type: 'page_id',
        page_id: 'page-123',
      };
      const result = ParentSchema.safeParse(parent);
      expect(result.success).toBe(true);
    });

    it('should validate workspace parent', () => {
      const parent = {
        type: 'workspace',
        workspace: true,
      };
      const result = ParentSchema.safeParse(parent);
      expect(result.success).toBe(true);
    });

    it('should validate block parent', () => {
      const parent = {
        type: 'block_id',
        block_id: 'block-123',
      };
      const result = ParentSchema.safeParse(parent);
      expect(result.success).toBe(true);
    });
  });

  describe('FileObjectSchema', () => {
    it('should validate notion file', () => {
      const file = {
        type: 'file',
        file: {
          url: 'https://notion.so/file.pdf',
          expiry_time: '2024-01-01T00:00:00.000Z',
        },
      };
      const result = FileObjectSchema.safeParse(file);
      expect(result.success).toBe(true);
    });

    it('should validate external file', () => {
      const file = {
        type: 'external',
        external: {
          url: 'https://example.com/image.png',
        },
      };
      const result = FileObjectSchema.safeParse(file);
      expect(result.success).toBe(true);
    });

    it('should validate file upload reference', () => {
      const file = {
        type: 'file_upload',
        file_upload: {
          id: 'upload-123',
        },
      };
      const result = FileObjectSchema.safeParse(file);
      expect(result.success).toBe(true);
    });
  });

  describe('EmojiSchema', () => {
    it('should validate emoji', () => {
      const emoji = {
        type: 'emoji',
        emoji: '🎉',
      };
      const result = EmojiSchema.safeParse(emoji);
      expect(result.success).toBe(true);
    });
  });

  describe('BlockSchema', () => {
    it('should validate paragraph block', () => {
      const block = {
        object: 'block',
        id: 'block-123',
        type: 'paragraph',
        paragraph: {
          rich_text: [
            {
              type: 'text',
              text: { content: 'Hello' },
            },
          ],
          color: 'default',
        },
      };
      const result = BlockSchema.safeParse(block);
      expect(result.success).toBe(true);
    });

    it('should validate heading block', () => {
      const block = {
        object: 'block',
        id: 'block-123',
        type: 'heading_1',
        heading_1: {
          rich_text: [{ type: 'text', text: { content: 'Title' } }],
          is_toggleable: false,
        },
      };
      const result = BlockSchema.safeParse(block);
      expect(result.success).toBe(true);
    });

    it('should validate to_do block', () => {
      const block = {
        object: 'block',
        id: 'block-123',
        type: 'to_do',
        to_do: {
          rich_text: [{ type: 'text', text: { content: 'Task' } }],
          checked: false,
        },
      };
      const result = BlockSchema.safeParse(block);
      expect(result.success).toBe(true);
    });

    it('should validate code block', () => {
      const block = {
        object: 'block',
        id: 'block-123',
        type: 'code',
        code: {
          rich_text: [{ type: 'text', text: { content: 'const x = 1;' } }],
          language: 'typescript',
        },
      };
      const result = BlockSchema.safeParse(block);
      expect(result.success).toBe(true);
    });

    it('should validate image block', () => {
      const block = {
        object: 'block',
        id: 'block-123',
        type: 'image',
        image: {
          type: 'external',
          external: { url: 'https://example.com/image.png' },
        },
      };
      const result = BlockSchema.safeParse(block);
      expect(result.success).toBe(true);
    });
  });

  describe('PropertyValueSchema', () => {
    it('should validate title property value', () => {
      const prop = {
        id: 'title',
        type: 'title',
        title: [{ type: 'text', text: { content: 'Page Title' } }],
      };
      const result = PropertyValueSchema.safeParse(prop);
      expect(result.success).toBe(true);
    });

    it('should validate number property value', () => {
      const prop = {
        id: 'number-id',
        type: 'number',
        number: 42,
      };
      const result = PropertyValueSchema.safeParse(prop);
      expect(result.success).toBe(true);
    });

    it('should validate checkbox property value', () => {
      const prop = {
        id: 'checkbox-id',
        type: 'checkbox',
        checkbox: true,
      };
      const result = PropertyValueSchema.safeParse(prop);
      expect(result.success).toBe(true);
    });

    it('should validate select property value', () => {
      const prop = {
        id: 'select-id',
        type: 'select',
        select: {
          id: 'option-1',
          name: 'Option A',
          color: 'blue',
        },
      };
      const result = PropertyValueSchema.safeParse(prop);
      expect(result.success).toBe(true);
    });

    it('should validate date property value', () => {
      const prop = {
        id: 'date-id',
        type: 'date',
        date: {
          start: '2024-01-01',
          end: '2024-01-31',
        },
      };
      const result = PropertyValueSchema.safeParse(prop);
      expect(result.success).toBe(true);
    });
  });

  describe('PageSchema', () => {
    it('should validate a page object', () => {
      const page = {
        object: 'page',
        id: 'page-123',
        created_time: '2024-01-01T00:00:00.000Z',
        last_edited_time: '2024-01-02T00:00:00.000Z',
        created_by: { object: 'user', id: 'user-1' },
        last_edited_by: { object: 'user', id: 'user-1' },
        cover: null,
        icon: null,
        parent: { type: 'workspace', workspace: true },
        archived: false,
        in_trash: false,
        properties: {
          title: {
            id: 'title',
            type: 'title',
            title: [{ type: 'text', text: { content: 'My Page' } }],
          },
        },
        url: 'https://notion.so/my-page',
        public_url: null,
      };
      const result = PageSchema.safeParse(page);
      expect(result.success).toBe(true);
    });
  });

  describe('utility functions', () => {
    describe('createRichText', () => {
      it('should create a simple rich text object', () => {
        const result = createRichText('Hello');
        expect(result).toEqual({
          type: 'text',
          text: { content: 'Hello' },
        });
      });
    });

    describe('extractPlainText', () => {
      it('should extract plain text from rich text array', () => {
        const richText = [
          { type: 'text' as const, text: { content: 'Hello ' } },
          { type: 'text' as const, text: { content: 'world' } },
        ];
        const result = extractPlainText(richText);
        expect(result).toBe('Hello world');
      });

      it('should use plain_text if available', () => {
        const richText = [
          { type: 'text' as const, text: { content: 'Hello' }, plain_text: 'Hi' },
        ];
        const result = extractPlainText(richText);
        expect(result).toBe('Hi');
      });
    });
  });
});
