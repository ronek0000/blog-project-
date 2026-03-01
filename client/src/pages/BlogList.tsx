import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, Calendar, User, ChevronRight, Plus } from "lucide-react";

export default function BlogList() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();

  const limit = 10;
  const offset = page * limit;

  const { data: posts, isLoading } = trpc.posts.list.useQuery({
    limit,
    offset,
    search: search || undefined,
    categoryId: selectedCategory,
  });

  const { data: categories } = trpc.categories.list.useQuery();

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleCategoryChange = (categoryId: number | undefined) => {
    setSelectedCategory(categoryId);
    setPage(0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-12">
        {/* Header */}
        <div className="mb-12 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Blog Posts</h1>
            <p className="text-lg text-muted-foreground">
              Discover amazing stories and insights from our community.
            </p>
          </div>
          <Link href="/admin/posts/create">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Post
            </Button>
          </Link>
        </div>

        {/* Search and Filter */}
        <div className="mb-12 flex flex-col gap-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-elegant pl-12"
            />
          </div>

          {/* Category Filter */}
          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => handleCategoryChange(undefined)}
                variant={selectedCategory === undefined ? "default" : "outline"}
                size="sm"
              >
                All Categories
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  onClick={() => handleCategoryChange(category.id)}
                  variant={
                    selectedCategory === category.id ? "default" : "outline"
                  }
                  size="sm"
                >
                  {category.name}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Posts Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card-elegant animate-pulse">
                <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                <div className="h-4 bg-muted rounded w-full mb-2" />
                <div className="h-4 bg-muted rounded w-5/6" />
              </div>
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {posts.map((post: any) => (
              <article
                key={post.posts.id}
                className="card-elegant group hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Featured Image */}
                  {post.posts.featuredImage && (
                    <div className="md:w-48 h-48 flex-shrink-0">
                      <img
                        src={post.posts.featuredImage}
                        alt={post.posts.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
                        {post.users && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{post.users.name || post.users.email}</span>
                          </div>
                        )}
                        {post.posts.publishedAt && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(
                                post.posts.publishedAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>

                      <Link href={`/blog/${post.posts.slug}`} className="block">
                        <h2 className="text-2xl font-bold mb-2 group-hover:text-accent transition-colors">
                          {post.posts.title}
                        </h2>
                      </Link>

                      <p className="text-muted-foreground mb-4">
                        {post.posts.excerpt ||
                          post.posts.content.substring(0, 150) + "..."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      {post.categories && (
                        <span className="badge">{post.categories.name}</span>
                      )}
                      <Link href={`/blog/${post.posts.slug}`} className="inline-flex items-center gap-2 text-accent hover:gap-3 transition-all">
                        Read More
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">
              No posts found. Try adjusting your search or filters.
            </p>
            <Button
              onClick={() => {
                setSearch("");
                setSelectedCategory(undefined);
                setPage(0);
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Pagination */}
        {posts && posts.length > 0 && (
          <div className="flex items-center justify-center gap-4 mt-12">
            <Button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              variant="outline"
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page + 1}
            </span>
            <Button
              onClick={() => setPage(page + 1)}
              disabled={posts.length < limit}
              variant="outline"
            >
              Next
            </Button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
