'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { TextAlign } from '@tiptap/extension-text-align';
import { Highlight } from '@tiptap/extension-highlight';
import { Color } from '@tiptap/extension-color';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Copy,
  RotateCcw,
  RotateCw,
  Palette,
  Highlighter,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  className,
  disabled,
  onKeyDown,
}: RichTextEditorProps) {
  const editor = useEditor(
    {
      extensions: [
        StarterKit,
        TextStyle,
        Color.configure({
          types: ['textStyle'],
        }),
        Highlight.configure({
          multicolor: true,
        }),
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),
      ],
      content: value,
      onUpdate: ({ editor }) => {
        onChange(editor.getHTML());
      },
      editable: !disabled,
    },
    [disabled]
  );

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className={cn('border rounded-lg bg-white dark:bg-slate-900', className)}>
      <div className="flex flex-wrap gap-1 p-2 border-b bg-slate-50 dark:bg-slate-800">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50',
            editor.isActive('bold') && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Bold (Ctrl+B)"
        >
          <Bold size={16} />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50',
            editor.isActive('italic') && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Italic (Ctrl+I)"
        >
          <Italic size={16} />
        </button>

        <button
          onClick={() => editor.chain().focus().clearNodes().run()}
          className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
          title="Clear Formatting"
        >
          <RotateCcw size={16} />
        </button>

        <div className="border-l dark:border-slate-700" />

        <button
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700',
            editor.isActive({ textAlign: 'left' }) && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Align Left"
        >
          <AlignLeft size={16} />
        </button>

        <button
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700',
            editor.isActive({ textAlign: 'center' }) && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Align Center"
        >
          <AlignCenter size={16} />
        </button>

        <button
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700',
            editor.isActive({ textAlign: 'right' }) && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Align Right"
        >
          <AlignRight size={16} />
        </button>

        <div className="border-l dark:border-slate-700" />

        <button
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          className={cn(
            'p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700',
            editor.isActive('highlight') && 'bg-slate-200 dark:bg-slate-700'
          )}
          title="Highlight"
        >
          <Highlighter size={16} />
        </button>

        <input
          type="color"
          onInput={(e) =>
            editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()
          }
          value={editor.getAttributes('textStyle').color || '#000000'}
          className="w-8 h-8 rounded cursor-pointer"
          title="Text Color"
        />

        <div className="border-l dark:border-slate-700 ml-auto" />

        <button
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
          title="Undo (Ctrl+Z)"
        >
          <RotateCcw size={16} />
        </button>

        <button
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
          title="Redo (Ctrl+Y)"
        >
          <RotateCw size={16} />
        </button>
      </div>

      <EditorContent
        editor={editor}
        onKeyDown={onKeyDown}
        className={cn(
          'prose prose-sm dark:prose-invert max-w-none p-3 min-h-24 focus:outline-none',
          'prose-p:my-0 prose-p:leading-relaxed',
          'prose-headings:my-1 prose-headings:leading-relaxed',
          'prose-li:my-0'
        )}
      />
    </div>
  );
}
