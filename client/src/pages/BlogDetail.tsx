import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, User, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Streamdown } from "streamdown";

export default function BlogDetail() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug as string;

  const { user, isAuthenticated } = useAuth();
  const [commentContent, setCommentContent] = useState("");

  const { data: post, isLoading: postLoading } = trpc.posts.getBySlug.useQuery(
    { slug },
    { enabled: !!slug }
  );

  const { data: comments } = trpc.comments.list.useQuery(
    { postId: post?.posts.id || 0 },
    { enabled: !!post?.posts.id }
  );

  const createCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      setCommentContent("");
    },
  });

  const handleSubmitComment = async () => {
    if (!commentContent.trim() || !post?.posts.id) return;

    await createCommentMutation.mutateAsync({
      content: commentContent,
      postId: post.posts.id,
    });
  };

  if (postLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-muted rounded w-3/4 mb-4" />
            <div className="h-6 bg-muted rounded w-1/2" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container py-12 text-center">
          <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
          <p className="text-muted-foreground">
            The blog post you are looking for does not exist.
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-12">
        {/* Featured Image */}
        {post.posts.featuredImage && (
          <div className="mb-8 rounded-2xl overflow-hidden h-96">
            <img
              src={post.posts.featuredImage}
              alt={post.posts.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Article Header */}
        <article className="max-w-3xl mx-auto">
          <header className="mb-8">
            <h1 className="text-5xl font-bold mb-4">{post.posts.title}</h1>

            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border/50 pb-6">
              {post.users && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>{post.users.name || post.users.email}</span>
                </div>
              )}
              {post.posts.publishedAt && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(post.posts.publishedAt).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </span>
                </div>
              )}
              {post.posts.viewCount && (
                <div className="flex items-center gap-2">
                  <span>{post.posts.viewCount} views</span>
                </div>
              )}
            </div>
          </header>

          {/* Content */}
          <div className="markdown-content mb-12">
            <Streamdown>{post.posts.content}</Streamdown>
          </div>

          {/* Comments Section */}
          <section className="border-t border-border/50 pt-12">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
              <MessageCircle className="w-8 h-8" />
              Comments ({comments?.length || 0})
            </h2>

            {/* Comment Form */}
            {isAuthenticated && user ? (
              <div className="card-elegant mb-8">
                <h3 className="text-xl font-bold mb-4">Leave a Comment</h3>
                <div className="flex flex-col gap-4">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    className="input-elegant"
                    rows={4}
                  />
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!commentContent.trim()}
                    className="btn-primary self-start"
                  >
                    Post Comment
                  </Button>
                </div>
              </div>
            ) : (
              <div className="card-elegant mb-8 text-center">
                <p className="text-muted-foreground mb-4">
                  Please log in to leave a comment.
                </p>
              </div>
            )}

            {/* Comments List */}
            {comments && comments.length > 0 ? (
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment.comments.id} className="card-elegant">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-accent" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold">
                            {comment.users?.name || comment.users?.email}
                          </h4>
                          <span className="text-xs text-muted-foreground">
                            {new Date(
                              comment.comments.createdAt
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-foreground">
                          {comment.comments.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No comments yet. Be the first to comment!</p>
              </div>
            )}
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
