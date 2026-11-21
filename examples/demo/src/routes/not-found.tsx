import { buttonVariants, EmptyState } from 'admin-kit'
import { SearchX } from 'lucide-react'
import { Link } from 'wouter'

export default function NotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="There is no admin page here"
      description="The address may be mistyped, or the page moved."
      action={
        <Link href="/" className={buttonVariants({ variant: 'outline' })}>
          Go to overview
        </Link>
      }
    />
  )
}
