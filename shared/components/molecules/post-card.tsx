import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/atoms/card';
import { Post } from '@/shared/types';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Card className="h-full hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="line-clamp-1 text-lg">{post.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-neutral-500 line-clamp-3">{post.body}</p>
      </CardContent>
    </Card>
  );
}