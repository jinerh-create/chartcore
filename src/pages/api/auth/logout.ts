import type { APIRoute } from 'astro';
import { clearCookie } from '../../../lib/auth';

export const POST: APIRoute = async ({ redirect }) => {
  return new Response(null, {
    status: 302,
    headers: { 'Set-Cookie': clearCookie(), Location: '/login' }
  });
};
