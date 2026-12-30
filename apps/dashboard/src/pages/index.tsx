import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { AuthCardSkeleton } from '@/components/ui/SkeletonLoader'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    void router.replace('/login')
  }, [router])

  return <AuthCardSkeleton variant="blue" ariaLabel="Loading login" />
}
