import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as GET_LIST, POST as POST_ARTICLE } from '@/app/api/v1/articles/route';
import { GET as GET_ARTICLE, PATCH as UPDATE_ARTICLE, DELETE as DELETE_ARTICLE } from '@/app/api/v1/articles/[id]/route';
import * as apiAuth from '@/lib/api-auth';
import * as articleService from '@/services/article';

vi.mock('@/lib/api-auth', () => ({
  validateApiRequest: vi.fn(),
}));

vi.mock('@/services/article', () => ({
  listArticlesService: vi.fn(),
  createArticleService: vi.fn(),
  getArticleService: vi.fn(),
  updateArticleService: vi.fn(),
  deleteArticleService: vi.fn(),
  recordActivity: vi.fn(),
}));

describe('Article API Endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUserAuth = {
    user: { id: 'user-1', role: 'USER' },
    apiKey: null,
    source: 'WEB_SESSION',
  };

  const mockApiKeyAuth = {
    user: { id: 'user-1', role: 'USER' },
    apiKey: { id: 'key-1', name: 'Test Key' },
    source: 'API_KEY',
  };

  describe('GET /api/v1/articles', () => {
    it('returns 401 if unauthorized', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce({ error: 'Unauthorized' } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles');
      const res = await GET_LIST(req);
      
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.error.code).toBe('UNAUTHORIZED');
    });

    it('returns 200 and list of articles on success', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      vi.mocked(articleService.listArticlesService).mockResolvedValueOnce({ data: [], nextCursor: undefined } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles?limit=5');
      const res = await GET_LIST(req);
      
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toEqual([]);
      expect(data.meta.limit).toBe(5);
    });
  });

  describe('POST /api/v1/articles', () => {
    it('returns 400 on invalid payload', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockApiKeyAuth as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles', {
        method: 'POST',
        body: JSON.stringify({}), // Missing title and status
      });
      const res = await POST_ARTICLE(req);
      
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 201 on successful creation', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      const createdArticle = { id: '1', title: 'New Article', status: 'DRAFT' };
      vi.mocked(articleService.createArticleService).mockResolvedValueOnce(createdArticle as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles', {
        method: 'POST',
        body: JSON.stringify({ title: 'New Article', status: 'DRAFT' }),
      });
      const res = await POST_ARTICLE(req);
      
      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.data.title).toBe('New Article');
    });
  });

  describe('GET /api/v1/articles/[id]', () => {
    it('returns 404 if article not found', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      vi.mocked(articleService.getArticleService).mockResolvedValueOnce(null);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1');
      const res = await GET_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(404);
    });

    it('returns 403 if user is not author and not admin', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      vi.mocked(articleService.getArticleService).mockResolvedValueOnce({ id: '1', authorId: 'user-2' } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1');
      const res = await GET_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(403);
    });

    it('returns 200 on success', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      vi.mocked(articleService.getArticleService).mockResolvedValueOnce({ id: '1', authorId: 'user-1' } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1');
      const res = await GET_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(200);
    });
  });

  describe('PATCH /api/v1/articles/[id]', () => {
    it('returns 400 on invalid json', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1', {
        method: 'PATCH',
        body: 'invalid-json',
      });
      const res = await UPDATE_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(400);
    });

    it('returns 200 on successful update', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockApiKeyAuth as any);
      vi.mocked(articleService.updateArticleService).mockResolvedValueOnce({ id: '1', title: 'Updated' } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1', {
        method: 'PATCH',
        body: JSON.stringify({ title: 'Updated' }),
      });
      const res = await UPDATE_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data.title).toBe('Updated');
    });
  });

  describe('DELETE /api/v1/articles/[id]', () => {
    it('returns 200 on successful deletion', async () => {
      vi.mocked(apiAuth.validateApiRequest).mockResolvedValueOnce(mockUserAuth as any);
      vi.mocked(articleService.deleteArticleService).mockResolvedValueOnce({ success: true } as any);
      
      const req = new NextRequest('http://localhost:3000/api/v1/articles/1', { method: 'DELETE' });
      const res = await DELETE_ARTICLE(req, { params: Promise.resolve({ id: '1' }) });
      
      expect(res.status).toBe(200);
    });
  });
});
