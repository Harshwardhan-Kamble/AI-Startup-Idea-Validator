import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { ideaService } from '../services/idea.service.ts';
import catchAsync from '../utils/catchAsync.ts';
import ApiError from '../utils/ApiError.ts';

const ideaRoutes = new Hono();

const createIdeaSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(1),
});

const updateIdeaSchema = z.object({
  report: z.any().optional(),
  status: z.enum(['pending', 'completed', 'failed']).optional(),
});

ideaRoutes.get('/', catchAsync(async (c) => {
  const ideas = await ideaService.getIdeas();
  return c.json(ideas);
}));

ideaRoutes.get('/:id', catchAsync(async (c) => {
  const id = Number(c.req.param('id'));
  const idea = await ideaService.getIdeaById(id);
  if (!idea) throw new ApiError(404, 'Idea not found');
  return c.json(idea);
}));

ideaRoutes.post('/', zValidator('json', createIdeaSchema), async (c) => {
  const body = c.req.valid('json');
  const idea = await ideaService.createIdea(body);
  return c.json(idea, 201);
});

ideaRoutes.patch('/:id', zValidator('json', updateIdeaSchema), async (c) => {
  const id = Number(c.req.param('id'));
  const body = c.req.valid('json');
  const idea = await ideaService.updateIdea(id, body);
  return c.json(idea);
});

ideaRoutes.delete('/:id', catchAsync(async (c) => {
  const id = Number(c.req.param('id'));
  await ideaService.deleteIdea(id);
  return c.json({ message: 'Idea deleted successfully' });
}));

export default ideaRoutes;
