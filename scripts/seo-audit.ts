import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const articles = await prisma.article.findMany();
  let updatedCount = 0;
  
  for (const article of articles) {
    const updateData: Record<string, string> = {};
    
    // If no SEO metadata exists, populate it using the title and excerpt
    if (!article.seoTitle) {
      updateData.seoTitle = article.title;
    }
    
    if (!article.seoDescription && article.excerpt) {
      updateData.seoDescription = article.excerpt;
    }
    
    if (!article.canonicalUrl) {
      // Just a relative canonical is fine for fallback if not set. Wait, the fallback in generateMetadata handles this safely now.
      // We don't strictly need to write canonicalUrl if it's missing, since the page itself handles the dynamic fallback now.
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.article.update({
        where: { id: article.id },
        data: updateData,
      });
      updatedCount++;
    }
  }

  console.log(`SEO Audit completed. Examined ${articles.length} articles. Fixed SEO metadata for ${updatedCount} articles.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
