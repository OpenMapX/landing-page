import type { APIRoute } from 'astro';
import { blogFeed } from '../../lib/blog';
import { feeds } from '../../site';

export function getStaticPaths() {
  return feeds.map(([, type, path]) => ({
    params: { feed: path.split('/').pop() },
    props: { type },
  }));
}

export const GET: APIRoute = ({ site, props, params }) => {
  const feed = blogFeed(site!);
  const body = params.feed === 'atom.xml' ? feed.atom1()
    : params.feed === 'feed.xml' ? feed.rss2() : feed.json1();
  return new Response(body, { headers: { 'Content-Type': props.type } });
};
