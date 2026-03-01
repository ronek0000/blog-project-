import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { User, Mail, FileText, Upload } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    bio: (user?.bio as string) || "",
  });

  const updateProfileMutation = trpc.profile.update.useMutation({
    onSuccess: () => {
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const { data: myPosts } = trpc.posts.myPosts.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleSubmit = async () => {
    await updateProfileMutation.mutateAsync({
      name: formData.name || undefined,
      bio: formData.bio || undefined,
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      // Create a data URL for preview
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;
        
        // Update profile with avatar data URL
        await updateProfileMutation.mutateAsync({
          avatar: dataUrl,
        });
        
        toast.success("Avatar updated successfully!");
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Avatar upload failed:", error);
      toast.error("Failed to upload avatar");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="card-elegant mb-8">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
              {/* Avatar with Upload Overlay */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-accent/20 to-blue-500/20 flex items-center justify-center flex-shrink-0 border-2 border-accent/30 overflow-hidden">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "User"}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-accent/50" />
                  )}
                </div>
                <label className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <div className="flex flex-col items-center gap-1">
                    <Upload className="w-5 h-5 text-white" />
                    <span className="text-white text-xs font-medium">Upload</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={isUploadingAvatar}
                    className="hidden"
                  />
                </label>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">
                  {user?.name || "User"}
                </h1>
                <p className="text-muted-foreground flex items-center gap-2 mb-4">
                  <Mail className="w-4 h-4" />
                  {user?.email}
                </p>
                {user?.role === "admin" && (
                  <span className="badge bg-accent/20 text-accent">
                    Admin
                  </span>
                )}
              </div>

              {/* Edit Button */}
              <Button
                onClick={() => setIsEditing(!isEditing)}
                variant={isEditing ? "destructive" : "default"}
              >
                {isEditing ? "Cancel" : "Edit Profile"}
              </Button>
            </div>
          </div>

          {/* Edit Form */}
          {isEditing && (
            <div className="card-elegant mb-8">
              <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
              <div className="flex flex-col gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Name
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="input-elegant"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Bio
                  </label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    className="input-elegant"
                    placeholder="Tell us about yourself"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Profile Picture
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden border border-border">
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>
                    <label className="flex-1">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isUploadingAvatar}
                        className="w-full"
                        asChild
                      >
                        <span>
                          {isUploadingAvatar ? "Uploading..." : "Choose Image"}
                        </span>
                      </Button>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={isUploadingAvatar}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Max file size: 5MB. Supported formats: JPG, PNG, GIF, WebP
                  </p>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={updateProfileMutation.isPending}
                  className="btn-primary self-start"
                >
                  {updateProfileMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </Button>
              </div>
            </div>
          )}

          {/* Bio Section */}
          {user?.bio && !isEditing && (
            <div className="card-elegant mb-8">
              <h2 className="text-2xl font-bold mb-4">About</h2>
              <p className="text-foreground whitespace-pre-wrap">
                {user.bio as string}
              </p>
            </div>
          )}

          {/* My Posts Section (for admins) */}
          {user?.role === "admin" && (
            <div className="card-elegant">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <FileText className="w-6 h-6" />
                  My Posts
                </h2>
                <Button
                  onClick={() => navigate("/admin/posts/create")}
                  className="btn-primary"
                >
                  Create New Post
                </Button>
              </div>

              {myPosts && myPosts.length > 0 ? (
                <div className="space-y-4">
                  {myPosts.map((post: any) => (
                    <div
                      key={post.id}
                      className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <h3 className="font-semibold">{post.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {post.published ? "Published" : "Draft"} •{" "}
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => navigate(`/blog/${post.slug}`)}
                          variant="outline"
                          size="sm"
                        >
                          View
                        </Button>
                        <Button
                          onClick={() =>
                            navigate(`/admin/posts/${post.id}/edit`)
                          }
                          variant="outline"
                          size="sm"
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>You haven't created any posts yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
