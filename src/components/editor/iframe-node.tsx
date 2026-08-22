import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    iframe: {
      setIframe: (options: { src: string }) => ReturnType
    }
  }
}

const IframeComponent = (props: NodeViewProps) => {
  const { node, updateAttributes, deleteNode, editor } = props;
  const src = node.attrs.src;
  
  // This helps prevent focus trapping inside the iframe when editing
  const isEditable = editor.isEditable;

  return (
    <NodeViewWrapper className="border border-border rounded-md p-4 my-8 bg-muted/20 relative group">
      {isEditable && (
        <>
          <div className="absolute -top-3 left-4 bg-background px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground border border-border rounded-sm">
            Embed Iframe
          </div>
          
          <div className="flex items-center gap-2 mb-4 mt-2">
            <Input 
              value={src || ''}
              onChange={e => updateAttributes({ src: e.target.value })}
              placeholder="Iframe URL (e.g., https://www.youtube.com/embed/... or https://www.instagram.com/p/.../embed)"
              className="bg-background h-8 text-sm"
            />
            <Button variant="ghost" size="icon" onClick={() => deleteNode()} className="h-8 w-8 shrink-0">
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </>
      )}
      
      <div className={`iframe-wrapper relative w-full pt-[56.25%] bg-background border border-border rounded-sm overflow-hidden ${isEditable ? 'ring-1 ring-border/50' : ''}`}>
        {src ? (
          <>
            {isEditable && <div className="absolute inset-0 z-10" title="Iframe protected for editing"></div>}
            <iframe 
              src={src} 
              className="absolute top-0 left-0 w-full h-full border-0 pointer-events-none" 
              allowFullScreen 
              allow={node.attrs.allow}
            />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm font-medium bg-muted/10">
            Enter an embed URL above to preview
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}

export const IframeNode = Node.create({
  name: 'iframe',
  group: 'block',
  atom: true,

  addOptions() {
    return {
      allowFullscreen: true,
      HTMLAttributes: {
        class: 'iframe-wrapper',
      },
    }
  },

  addAttributes() {
    return {
      src: { default: null },
      frameborder: { default: '0' },
      allowfullscreen: { default: this.options.allowFullscreen, parseHTML: () => this.options.allowFullscreen },
      allow: { default: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture' },
      width: { default: '100%' },
      height: { default: '450' }
    }
  },

  parseHTML() {
    return [{ tag: 'iframe' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', this.options.HTMLAttributes, ['iframe', mergeAttributes(HTMLAttributes)]]
  },

  addNodeView() {
    return ReactNodeViewRenderer(IframeComponent)
  },

  addCommands() {
    return {
      setIframe: (options: { src: string }) => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        })
      },
    }
  }
})
