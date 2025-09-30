import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

interface CommentModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (comment: string) => void
  initialComment?: string | null
}

export function CommentModal({
  isOpen,
  onClose,
  onSave,
  initialComment = '',
}: CommentModalProps) {
  const [comment, setComment] = useState(initialComment || '')

  const handleSave = () => {
    onSave(comment)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Añade un comentario</DialogTitle>
          <DialogDescription>
            Añade un comentario para esta comprobación.
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <Textarea
            placeholder='Escribe tu comentario aquí...'
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className='min-h-[100px]'
          />
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
