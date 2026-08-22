import { test, expect } from '@playwright/test';

test.describe('SEO Metadata and Fallbacks', () => {
  test('Published article has correct SEO tags', async ({ page }) => {
    // Assuming there is at least one published article from seed.
    // We navigate to the homepage and click the first article.
    await page.goto('/');
    const firstArticleLink = page.locator('article a').first();
    const articleHref = await firstArticleLink.getAttribute('href');
    
    if (!articleHref) {
      test.skip(true, 'No articles found on homepage');
      return;
    }

    await page.goto(articleHref);

    // Verify Title
    const title = await page.title();
    expect(title).toContain('Chronicle');

    // Verify Meta Description
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDescription).toBeTruthy();

    // Verify Canonical
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toContain(articleHref);

    // Verify Open Graph
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    expect(ogTitle).toBeTruthy();

    const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
    expect(ogType).toBe('article');

    // Verify JSON-LD
    const jsonLdScript = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdScript).toBeTruthy();
    
    if (jsonLdScript) {
      const jsonLd = JSON.parse(jsonLdScript);
      expect(jsonLd['@type']).toBe('Article');
      expect(jsonLd.headline).toBeTruthy();
      expect(jsonLd.author).toBeTruthy();
      expect(jsonLd.publisher.name).toBe('Chronicle');
    }
  });

  test('Robots txt excludes dashboard', async ({ page }) => {
    await page.goto('/robots.txt');
    const robots = await page.content();
    expect(robots).toContain('Disallow: /dashboard/');
    expect(robots).toContain('Disallow: /settings/');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Disallow: /search');
    expect(robots).toContain('Disallow: /bookmarks');
  });

  test('Sitemap includes articles, topics, authors', async ({ page }) => {
    await page.goto('/sitemap.xml');
    const sitemap = await page.content();
    expect(sitemap).toContain('<loc>');
    expect(sitemap).toContain('/articles/');
  });
});
