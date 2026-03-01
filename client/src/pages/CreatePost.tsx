import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";

export default function CreatePost() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [preview, setPreview] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    excerpt: "",
    featuredImage: "",
    categoryId: undefined as number | undefined,
    seoTitle: "",
    seoDescription: "",
    seoKeywords: "",
    published: false,
  });

  const { data: categories } = trpc.categories.list.useQuery();
  const createPostMutation = trpc.posts.create.useMutation({
    onSuccess: () => {
      alert("Post created successfully!");
      navigate("/blog");
    },
    onError: (error) => {
      console.error("Error:", error);
      alert(`Error: ${error.message}`);
    },
  });

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  const handleSubmit = async () => {
    if (!formData.title || !formData.content) {
      alert("Please fill in title and content");
      return;
    }

    try {
      await createPostMutation.mutateAsync({
        title: formData.title,
        slug: formData.slug || undefined,
        content: formData.content,
        categoryId: formData.categoryId || undefined,
        imageUrl: formData.featuredImage || undefined,
        published: formData.published,
      });
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">Create New Post</h1>

          {preview ? (
            <div className="card-elegant mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Preview</h2>
                <Button
                  onClick={() => setPreview(false)}
                  variant="outline"
                >
                  Edit
                </Button>
              </div>

              <div className="mb-6">
                {formData.featuredImage && (
                  <img
                    src={formData.featuredImage}
                    alt={formData.title}
                    className="w-full h-96 object-cover rounded-lg mb-6"
                  />
                )}
                <h1 className="text-5xl font-bold mb-4">{formData.title}</h1>
                <div className="flex items-center gap-4 mb-6 text-muted-foreground">
                  <span>{user?.name || user?.email}</span>
                  <span>•</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div className="markdown-content mb-8">
                <Streamdown>{formData.content}</Streamdown>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={createPostMutation.isPending}
                className="btn-primary"
              >
                {createPostMutation.isPending ? "Publishing..." : "Publish Post"}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Title *
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setFormData({
                      ...formData,
                      title,
                      slug: generateSlug(title),
                    });
                  }}
                  className="input-elegant"
                  placeholder="Post title"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Slug *
                </label>
                <Input
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  className="input-elegant"
                  placeholder="post-slug"
                />
              </div>

              {/* Featured Image */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Featured Image URL
                </label>
                <Input
                  type="url"
                  value={formData.featuredImage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      featuredImage: e.target.value,
                    })
                  }
                  className="input-elegant"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Category
                </label>
                <select
                  value={formData.categoryId || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      categoryId: e.target.value
                        ? parseInt(e.target.value)
                        : undefined,
                    })
                  }
                  className="input-elegant"
                >
                  <option value="">Select a category</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Excerpt
                </label>
                <Textarea
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  className="input-elegant"
                  placeholder="Brief summary of your post"
                  rows={2}
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Content * (Markdown)
                </label>
                <Textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="input-elegant font-mono text-sm"
                  placeholder="# Your content here..."
                  rows={12}
                />
              </div>

              {/* SEO Fields */}
              <div className="border-t border-border/50 pt-6">
                <h3 className="text-lg font-bold mb-4">SEO Settings</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      SEO Title
                    </label>
                    <Input
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          seoTitle: e.target.value,
                        })
                      }
                      className="input-elegant"
                      placeholder="SEO title (60 chars)"
                      maxLength={60}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      SEO Description
                    </label>
                    <Textarea
                      value={formData.seoDescription}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          seoDescription: e.target.value,
                        })
                      }
                      className="input-elegant"
                      placeholder="SEO description (160 chars)"
                      maxLength={160}
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Keywords
                    </label>
                    <Input
                      type="text"
                      value={formData.seoKeywords}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          seoKeywords: e.target.value,
                        })
                      }
                      className="input-elegant"
                      placeholder="keyword1, keyword2, keyword3"
                    />
                  </div>
                </div>
              </div>

              {/* Publish */}
              <div className="flex items-center gap-4 border-t border-border/50 pt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        published: e.target.checked,
                      })
                    }
                    className="w-4 h-4"
                  />
                  <span className="font-semibold">Publish immediately</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-6">
                <Button
                  onClick={() => setPreview(true)}
                  variant="outline"
                  className="flex-1"
                >
                  Preview
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={createPostMutation.isPending}
                  className="btn-primary flex-1"
                >
                  {createPostMutation.isPending ? "Publishing..." : "Publish"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
