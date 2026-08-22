import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Metadata } from "next"
import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import { auth } from "@/lib/auth"
import { getFollowStatusService } from "@/services/follow"
import { FollowButton } from "@/components/ui/follow-button"

type Props = {
  params: Promise<{ username: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  
  const user = await prisma.user.findUnique({
    where: { username }
  })

  if (!user) return {}

  return {
    title: `${user.name || user.username} - Chronicle`,
    description: user.bio || `Read stories by ${user.name || user.username} on Chronicle.`,
    alternates: {
      canonical: `/${user.username}`,
    },
    openGraph: {
      title: `${user.name || user.username} - Chronicle`,
      description: user.bio || `Read stories by ${user.name || user.username} on Chronicle.`,
      type: "profile",
      images: user.image ? [user.image] : [],
    }
  }
}

export default async function AuthorProfilePage({ params, searchParams }: Props) {
  const { username } = await params;
  const resolvedSearchParams = await searchParams;
  const currentTab = typeof resolvedSearchParams.tab === 'string' ? resolvedSearchParams.tab : 'stories';
  
  const cleanUsername = username.startsWith('%40') ? username.substring(3) : username.startsWith('@') ? username.substring(1) : username;

  const user = await prisma.user.findUnique({
    where: { username: cleanUsername },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { tags: true }
      },
      followers: {
        include: {
          follower: { select: { name: true, username: true, image: true, bio: true } }
        },
        orderBy: { createdAt: "desc" }
      },
      following: {
        include: {
          following: { select: { name: true, username: true, image: true, bio: true } }
        },
        orderBy: { createdAt: "desc" }
      },
      _count: {
        select: { followers: true, following: true }
      }
    }
  })

  if (!user) notFound()
  
  const session = await auth()
  const isOwnProfile = session?.user?.id === user.id
  
  let isFollowing = false
  if (session?.user?.username && !isOwnProfile) {
    isFollowing = await getFollowStatusService(session.user.username, user.username!)
  } else if (session?.user?.id && !session?.user?.username && !isOwnProfile) {
    // Fallback if JWT is stale and doesn't have username
    const dbUser = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (dbUser?.username) {
      isFollowing = await getFollowStatusService(dbUser.username, user.username!)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl min-h-[60vh]">
      
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center mb-10 max-w-2xl mx-auto">
        <Avatar src={user.image} alt={user.name || user.username} size="xl" className="mb-6" />
        <h1 className="text-4xl font-serif font-medium tracking-tight mb-2">
          {user.name || user.username}
        </h1>
        <p className="text-muted-foreground font-medium mb-4">
          @{user.username}
        </p>
        
        {user.bio && (
          <p className="text-lg text-muted-foreground leading-relaxed font-serif text-balance mb-6">
            {user.bio}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground mb-8">
          {user.website && (
            <a href={user.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors hover:underline">
              {new URL(user.website.startsWith('http') ? user.website : `https://${user.website}`).hostname}
            </a>
          )}
          {user.website && <span>•</span>}
          <span>Joined {user.createdAt.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
        </div>
        
        <FollowButton 
          targetUsername={user.username!} 
          initialIsFollowing={isFollowing} 
          followerCount={user._count.followers}
          isOwnProfile={isOwnProfile}
        />
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-border mb-12">
        <div className="flex gap-8">
          <Link 
            href={`/${user.username}?tab=stories`}
            className={`pb-4 text-sm font-medium transition-colors border-b-2 ${currentTab === 'stories' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
          >
            Stories
          </Link>
          <Link 
            href={`/${user.username}?tab=followers`}
            className={`pb-4 text-sm font-medium transition-colors border-b-2 ${currentTab === 'followers' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
          >
            Followers ({user._count.followers})
          </Link>
          <Link 
            href={`/${user.username}?tab=following`}
            className={`pb-4 text-sm font-medium transition-colors border-b-2 ${currentTab === 'following' ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
          >
            Following ({user._count.following})
          </Link>
        </div>
      </div>

      {/* Tab Content */}
      {currentTab === 'stories' && (
        <div>
          {user.articles.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-xl font-serif mb-2">No stories published yet.</p>
              <p>Check back later for updates from this author.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {user.articles.map((article) => (
                <article key={article.id} className="py-8 group flex flex-col md:flex-row gap-6 md:gap-10 items-start">
                  <div className="flex-1 order-2 md:order-1">
                    <Link href={`/articles/${article.slug}`} className="block">
                      <h2 className="text-2xl font-serif font-medium leading-tight mb-3 group-hover:text-muted-foreground transition-colors">
                        {article.title}
                      </h2>
                      {article.excerpt && (
                        <p className="text-muted-foreground line-clamp-2 leading-relaxed mb-4 font-serif">
                          {article.excerpt}
                        </p>
                      )}
                    </Link>
                    
                    <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground">
                      <time dateTime={article.publishedAt?.toISOString()}>
                        {article.publishedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </time>
                      <span>·</span>
                      <span>{Math.max(1, Math.ceil((article.content?.split(' ').length || 0) / 200))} min read</span>
                      
                      {article.tags.length > 0 && (
                        <>
                          <span>·</span>
                          <div className="flex gap-2">
                            {article.tags.slice(0, 2).map((tag: { id: string, name: string, slug: string }) => (
                              <Link key={tag.id} href={`/topics/${tag.slug}`} className="hover:text-foreground hover:underline px-2 py-0.5 bg-muted rounded-full transition-colors">
                                {tag.name}
                              </Link>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {article.coverImageUrl && (
                    <div className="w-full md:w-[240px] shrink-0 order-1 md:order-2">
                      <Link href={`/articles/${article.slug}`} className="block aspect-[3/2] overflow-hidden bg-muted rounded-md">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={article.coverImageUrl} 
                          alt={article.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {currentTab === 'followers' && (
        <div className="max-w-2xl mx-auto">
          {user.followers.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-xl font-serif mb-2">No followers yet.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {user.followers.map((f) => (
                <div key={`${f.followerId}-${f.followingId}`} className="py-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar src={f.follower.image} alt={f.follower.name || f.follower.username || ""} size="lg" />
                    <div className="flex flex-col">
                      <Link href={`/${f.follower.username}`} className="font-medium hover:underline text-foreground">
                        {f.follower.name || f.follower.username}
                      </Link>
                      {f.follower.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-1 max-w-sm mt-1">{f.follower.bio}</p>
                      )}
                    </div>
                  </div>
                  <Link href={`/${f.follower.username}`} className="text-sm font-medium hover:text-brand">
                    View Profile
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {currentTab === 'following' && (
        <div className="max-w-2xl mx-auto">
          {user.following.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-xl font-serif mb-2">Not following anyone.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {user.following.map((f) => (
                <div key={`${f.followerId}-${f.followingId}`} className="py-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar src={f.following.image} alt={f.following.name || f.following.username || ""} size="lg" />
                    <div className="flex flex-col">
                      <Link href={`/${f.following.username}`} className="font-medium hover:underline text-foreground">
                        {f.following.name || f.following.username}
                      </Link>
                      {f.following.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-1 max-w-sm mt-1">{f.following.bio}</p>
                      )}
                    </div>
                  </div>
                  <Link href={`/${f.following.username}`} className="text-sm font-medium hover:text-brand">
                    View Profile
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
    </div>
  )
}
