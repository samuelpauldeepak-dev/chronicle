import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getArticleService, createArticleService, updateArticleService, deleteArticleService, OperationContext } from '@/services/article';
import { prisma } from '@/lib/prisma';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    article: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    tag: {
      upsert: vi.fn(),
    },
    outboxEvent: {
      create: vi.fn(),
    },
    integrationActivity: {
      create: vi.fn(),
    },
    $transaction: vi.fn((callback) => callback(prisma)),
  },
}));

describe('Article Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const ctx: OperationContext = {
    actorType: 'USER',
    actorId: 'user-1',
    source: 'WEB_UI',
  };

  describe('getArticleService', () => {
    it('returns null if article not found', async () => {
      vi.mocked(prisma.article.findFirst).mockResolvedValueOnce(null);
      const article = await getArticleService('invalid-id');
      expect(article).toBeNull();
    });

    it('returns published article without authorId', async () => {
      const mockArticle = { id: '1', status: 'PUBLISHED', authorId: 'user-2' } as any;
      vi.mocked(prisma.article.findFirst).mockResolvedValueOnce(mockArticle);
      const article = await getArticleService('1');
      expect(article).toEqual(mockArticle);
    });

    it('returns draft article if authorId matches', async () => {
      const mockArticle = { id: '1', status: 'DRAFT', authorId: 'user-1' } as any;
      vi.mocked(prisma.article.findFirst).mockResolvedValueOnce(mockArticle);
      const article = await getArticleService('1', 'user-1');
      expect(article).toEqual(mockArticle);
    });

    it('returns null for draft article if authorId does not match', async () => {
      const mockArticle = { id: '1', status: 'DRAFT', authorId: 'user-2' } as any;
      vi.mocked(prisma.article.findFirst).mockResolvedValueOnce(mockArticle);
      const article = await getArticleService('1', 'user-1');
      expect(article).toBeNull();
    });
  });

  describe('createArticleService', () => {
    it('creates an article successfully', async () => {
      const input = {
        authorId: 'user-1',
        title: 'Test Article',
        status: 'DRAFT',
      };
      const createdArticle = { id: '1', ...input, slug: 'test-article' } as any;
      
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(null); // Slug generation
      vi.mocked(prisma.article.create).mockResolvedValueOnce(createdArticle);
      
      const result = await createArticleService(input, ctx);
      
      expect(prisma.article.create).toHaveBeenCalled();
      expect(prisma.outboxEvent.create).toHaveBeenCalled();
      expect(prisma.integrationActivity.create).toHaveBeenCalled();
      expect(result).toEqual(createdArticle);
    });
  });

  describe('updateArticleService', () => {
    it('throws forbidden if user is not author and not admin', async () => {
      const mockArticle = { id: '1', authorId: 'user-2', status: 'DRAFT' } as any;
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(mockArticle);
      
      await expect(
        updateArticleService({ id: '1', authorId: 'user-1', role: 'USER' }, ctx)
      ).rejects.toThrow('Forbidden');
    });

    it('updates article if user is author', async () => {
      const mockArticle = { id: '1', authorId: 'user-1', status: 'DRAFT' } as any;
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(mockArticle);
      vi.mocked(prisma.article.update).mockResolvedValueOnce({ ...mockArticle, title: 'Updated' });
      
      const result = await updateArticleService({ id: '1', authorId: 'user-1', role: 'USER', title: 'Updated' }, ctx);
      expect(prisma.article.update).toHaveBeenCalled();
      expect(result.title).toBe('Updated');
    });

    it('updates article if user is admin, even if not author', async () => {
      const mockArticle = { id: '1', authorId: 'user-2', status: 'DRAFT' } as any;
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(mockArticle);
      vi.mocked(prisma.article.update).mockResolvedValueOnce({ ...mockArticle, title: 'Updated Admin' });
      
      const result = await updateArticleService({ id: '1', authorId: 'admin-1', role: 'ADMIN', title: 'Updated Admin' }, ctx);
      expect(prisma.article.update).toHaveBeenCalled();
      expect(result.title).toBe('Updated Admin');
    });
  });

  describe('deleteArticleService', () => {
    it('throws forbidden if user is not author and not admin', async () => {
      const mockArticle = { id: '1', authorId: 'user-2' } as any;
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(mockArticle);
      
      await expect(
        deleteArticleService('1', 'user-1', 'USER', ctx)
      ).rejects.toThrow('Forbidden');
    });

    it('deletes article successfully', async () => {
      const mockArticle = { id: '1', authorId: 'user-1' } as any;
      vi.mocked(prisma.article.findUnique).mockResolvedValueOnce(mockArticle);
      vi.mocked(prisma.article.delete).mockResolvedValueOnce(mockArticle);
      
      const result = await deleteArticleService('1', 'user-1', 'USER', ctx);
      expect(prisma.article.delete).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result.success).toBe(true);
    });
  });
});
