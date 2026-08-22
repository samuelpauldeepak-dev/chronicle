"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import TextAlign from '@tiptap/extension-text-align'
import LinkExtension from '@tiptap/extension-link'
import { IframeNode } from './iframe-node'
import Papa from 'papaparse'
import { Button } from '../ui/button'
import { uploadImageAction } from '@/actions/image'
import { useRef, useState } from 'react'
import { 
  Bold, 
  Italic, 
  Heading2, 
  Heading3, 
  Quote, 
  List, 
  ListOrdered, 
  Image as ImageIcon,
  Loader2,
  Table as TableIcon,
  TableProperties,
  Upload,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Unlink,
  Code as EmbedIcon
} from 'lucide-react'

interface TiptapProps {
  content: string
  onChange: (html: string) => void
}

export function Tiptap({ content, onChange }: TiptapProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const csvInputRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        HTMLAttributes: {
          class: 'rounded-sm max-w-full my-8 shadow-sm',
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse table-auto w-full text-sm my-8',
        },
      }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
      }),
      IframeNode,
    ],
    content,
    editorProps: {
      attributes: {
        class: 'article-prose w-full min-h-[400px] focus:outline-none bg-transparent',
      },
      handlePaste: (view, event) => {
        const text = event.clipboardData?.getData('text/plain')
        if (text) {
          const trimmed = text.trim();
          
          // Auto-detect raw iframe code
          if (trimmed.includes('<iframe') && trimmed.includes('src=')) {
            const srcMatch = trimmed.match(/src=["']([^"']+)["']/);
            if (srcMatch && srcMatch[1]) {
              setTimeout(() => {
                editor.commands.insertContent({
                  type: 'iframe',
                  attrs: { src: srcMatch[1] }
                })
              }, 0);
              return true;
            }
          }
        }
        return false;
      }
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  if (!editor) {
    return null
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    const res = await uploadImageAction(formData)
    setIsUploading(false)
    
    if (res?.url) {
      editor.chain().focus().setImage({ src: res.url }).run()
    } else {
      alert(res?.error || "Failed to upload image")
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    Papa.parse(file, {
      complete: (results) => {
        if (results.errors.length > 0) {
          alert("Error parsing CSV: " + results.errors[0].message)
          return
        }

        const data = results.data as string[][]
        if (data.length === 0) return

        // Assume first row is header
        const headerRow = data[0]
        const bodyRows = data.slice(1)

        let html = '<table class="border-collapse table-auto w-full text-sm my-8"><tbody>'
        html += '<tr>'
        headerRow.forEach(cell => {
          html += `<th>${cell}</th>`
        })
        html += '</tr>'
        
        bodyRows.forEach(row => {
          html += '<tr>'
          row.forEach(cell => {
            html += `<td>${cell}</td>`
          })
          html += '</tr>'
        })
        html += '</tbody></table>'

        editor.commands.insertContent(html)
      },
      error: (err) => {
        alert("Failed to parse CSV: " + err.message)
      }
    })

    if (csvInputRef.current) {
      csvInputRef.current.value = ""
    }
  }

  return (
    <div className="w-full flex flex-col group relative">
      <div className="sticky top-[73px] z-20 flex flex-wrap items-center gap-1 bg-background/95 backdrop-blur py-2 border-b border-border/50 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('bold') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Bold"
          aria-label="Bold"
          aria-pressed={editor.isActive('bold')}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('italic') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Italic"
          aria-label="Italic"
          aria-pressed={editor.isActive('italic')}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('heading', { level: 2 }) ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Heading 2"
          aria-label="Heading 2"
          aria-pressed={editor.isActive('heading', { level: 2 })}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('heading', { level: 3 }) ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Heading 3"
          aria-label="Heading 3"
          aria-pressed={editor.isActive('heading', { level: 3 })}
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('bulletList') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Bullet List"
          aria-label="Bullet List"
          aria-pressed={editor.isActive('bulletList')}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('orderedList') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Ordered List"
          aria-label="Ordered List"
          aria-pressed={editor.isActive('orderedList')}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive('blockquote') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Quote"
          aria-label="Blockquote"
          aria-pressed={editor.isActive('blockquote')}
        >
          <Quote className="h-4 w-4" />
        </Button>

        {/* Alignment */}
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive({ textAlign: 'left' }) ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Align Left"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive({ textAlign: 'center' }) ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Align Center"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={`h-9 w-9 rounded-sm ${editor.isActive({ textAlign: 'right' }) ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Align Right"
        >
          <AlignRight className="h-4 w-4" />
        </Button>
        
        {/* Link */}
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            const previousUrl = editor.getAttributes('link').href
            const url = window.prompt('URL', previousUrl)
            if (url === null) return // cancelled
            if (url === '') {
              editor.chain().focus().extendMarkRange('link').unsetLink().run()
              return
            }
            editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
          }}
          className={`h-9 w-9 rounded-sm ${editor.isActive('link') ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
          title="Set Link"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().unsetLink().run()}
          disabled={!editor.isActive('link')}
          className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
          title="Unset Link"
        >
          <Unlink className="h-4 w-4" />
        </Button>

        <div className="w-px h-5 bg-border mx-1" />
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
          title="Insert Table"
          aria-label="Insert Table"
        >
          <TableIcon className="h-4 w-4" />
        </Button>
        {editor.isActive('table') && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="h-9 w-9 rounded-sm text-destructive hover:text-destructive hover:bg-destructive/10"
              title="Delete Table"
              aria-label="Delete Table"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
              title="Add Column After"
              aria-label="Add Column After"
            >
              <TableProperties className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
              title="Add Row After"
              aria-label="Add Row After"
            >
              <TableProperties className="h-4 w-4 rotate-90" />
            </Button>
          </>
        )}
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
          title="Upload Image"
          aria-label="Upload Image"
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
        </Button>
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleImageUpload}
        />
        
        {/* Generic Embed */}
        <div className="w-px h-5 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            const embedInput = window.prompt('Paste an iframe embed code OR a URL:')
            if (embedInput) {
              if (embedInput.includes('<iframe') && embedInput.includes('src=')) {
                editor.chain().focus().insertContent(embedInput).run()
              } else if (embedInput.startsWith('http')) {
                editor.chain().focus().setIframe({ src: embedInput }).run()
              }
            }
          }}
          className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
          title="Embed Iframe or URL"
        >
          <EmbedIcon className="h-4 w-4" />
        </Button>
        
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => csvInputRef.current?.click()}
          className="h-9 w-9 rounded-sm text-muted-foreground hover:text-foreground"
          title="Import CSV as Table"
          aria-label="Import CSV as Table"
        >
          <Upload className="h-4 w-4" />
        </Button>
        <input 
          type="file" 
          accept=".csv" 
          className="hidden" 
          ref={csvInputRef}
          onChange={handleCsvImport}
        />
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
