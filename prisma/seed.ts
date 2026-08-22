import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create a default admin user
  const passwordHash = await bcryptjs.hash('password123', 10)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      username: 'admin',
      passwordHash,
      role: 'ADMIN',
      emailVerified: new Date(),
    },
  })
  
  console.log(`Created admin user: ${admin.email}`)

  // Create tags
  const tags = ['Engineering', 'Design', 'Product', 'Culture', 'Technology', 'Career']
  for (const tagName of tags) {
    await prisma.tag.upsert({
      where: { name: tagName },
      update: {},
      create: {
        name: tagName,
        slug: tagName.toLowerCase(),
      }
    })
  }

  const tagList = await prisma.tag.findMany()
  const getTagIds = (names: string[]) => tagList.filter(t => names.includes(t.name)).map(t => ({ id: t.id }))

  const articles = [
    {
      title: 'The Future of Frontend Architecture',
      slug: 'the-future-of-frontend-architecture',
      excerpt: 'As applications scale, how we structure our frontend code becomes the defining factor between velocity and technical debt.',
      content: `<h2>The Monolith vs. Micro-frontends</h2><p>For years, the debate has raged on. Should we break our massive frontend applications into smaller, deployable chunks? Or should we embrace the monolith and optimize our build processes?</p><p>In this article, we explore the trade-offs of both approaches.</p><h3>Why Velocity Matters</h3><p>Teams need to ship fast. But shipping fast without a solid foundation inevitably leads to a slowdown. The key is finding the right abstraction level.</p><blockquote>"Premature optimization is the root of all evil in programming." - Donald Knuth</blockquote><p>When considering architecture, focus on the domains that change together.</p>`,
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop',
      tags: { connect: getTagIds(['Engineering', 'Technology']) }
    },
    {
      title: 'Designing for Calm in a Noisy World',
      slug: 'designing-for-calm-in-a-noisy-world',
      excerpt: 'Modern interfaces are often an assault on our attention. Here is how we can design products that respect the user\'s focus.',
      content: `<h2>The Attention Economy</h2><p>Every pixel on the screen is competing for attention. Notifications, badges, pop-ups, and modals. It is exhausting.</p><h3>Principles of Calm Design</h3><ul><li><strong>Restraint:</strong> Do not show it if they do not need it right now.</li><li><strong>Subtlety:</strong> Use whitespace and typography to create hierarchy, not just loud colors.</li><li><strong>Respect:</strong> Allow users to complete their tasks without unnecessary interruptions.</li></ul><p>Let's build software that feels like a quiet library, not a crowded shopping mall.</p>`,
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1505322022379-7c3353ee6291?q=80&w=2000&auto=format&fit=crop',
      tags: { connect: getTagIds(['Design', 'Product']) }
    },
    {
      title: 'Transitioning from Maker to Manager',
      slug: 'transitioning-from-maker-to-manager',
      excerpt: 'The skills that made you a great engineer won\'t necessarily make you a great manager. A guide to navigating the hardest career shift.',
      content: `<h2>The Paradigm Shift</h2><p>As a maker, your output is tangible: code, designs, features. As a manager, your output is the output of your team.</p><h3>Letting Go of the Code</h3><p>The hardest part of becoming an engineering manager is realizing that writing code is no longer your primary job. Your job is now to clear roadblocks, align priorities, and grow your people.</p><blockquote>Your success is now measured by the success of others.</blockquote><p>It takes time to adjust to this new reality, but the leverage you gain is immense.</p>`,
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), // 10 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1552581234-26160f608093?q=80&w=2000&auto=format&fit=crop',
      tags: { connect: getTagIds(['Career', 'Culture']) }
    },
    {
      title: 'Why We Chose SQLite for Production',
      slug: 'why-we-chose-sqlite-for-production',
      excerpt: 'SQLite is no longer just a toy database for local development. With modern WAL mode and SSDs, it can power serious applications.',
      content: `<h2>Rethinking the Database Tier</h2><p>For decades, the standard architecture involved a massive, centralized database server. Postgres or MySQL were the default choices.</p><p>But what if you don't need a distributed database? What if your app runs on a single node?</p><h3>The Power of Simplicity</h3><p>SQLite is incredibly fast because there is no network overhead. It is just a file on disk. With WAL mode enabled, concurrent reads are fully supported, and writes are surprisingly fast.</p><ul><li>No N+1 query latency penalty over the network.</li><li>Zero configuration.</li><li>Trivial backups.</li></ul><p>Sometimes, the simplest architecture is the best one.</p>`,
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), // 15 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2000&auto=format&fit=crop',
      tags: { connect: getTagIds(['Engineering', 'Technology']) }
    },
    {
      title: 'Product Strategy in a Fast-Moving Market',
      slug: 'product-strategy-in-a-fast-moving-market',
      excerpt: 'How do you plan a roadmap when the underlying technology landscape changes every six months? Focus on user problems, not solutions.',
      content: `<h2>The Trap of Feature Factories</h2><p>It is easy to get caught up in building what competitors are building. But that is a reactive strategy, not a proactive one.</p><h3>The Problem-First Approach</h3><p>Instead of falling in love with a specific solution (like a new AI feature), fall in love with the user's problem. Problems remain relatively stable over time; only the solutions evolve.</p><blockquote>"People don't want to buy a quarter-inch drill. They want a quarter-inch hole." - Theodore Levitt</blockquote><p>If you anchor your strategy to the hole, you can safely swap out the drill for a laser when the technology arrives.</p>`,
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20), // 20 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2000&auto=format&fit=crop',
      tags: { connect: getTagIds(['Product', 'Strategy']) }
    },
    {
      title: 'Welcome to Chronicle',
      slug: 'welcome-to-the-platform',
      excerpt: 'This is the first article published on our new production-grade platform. Welcome to a better reading experience.',
      content: '<h2>A New Beginning</h2><p>This is the initial seeded article. You can start creating your own content right away.</p><p>We believe that writing should be focused, and reading should be calm. That is why we built Chronicle.</p>',
      contentFormat: 'HTML',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), // 30 days ago
      authorId: admin.id,
      coverImageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2000&auto=format&fit=crop',
      tags: { connect: getTagIds(['Product', 'Culture']) }
    }
  ]

  for (const articleData of articles) {
    const article = await prisma.article.upsert({
      where: { slug: articleData.slug },
      update: articleData,
      create: articleData,
    })
    console.log(`Created article: ${article.title}`)
  }
  
  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
