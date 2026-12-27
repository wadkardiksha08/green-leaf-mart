import { useEffect, useState } from "react";
import { Users, MessageCircle, Send } from "lucide-react";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Forum() {
  const { user, displayName } = useAuth();
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState({});
  const [replyText, setReplyText] = useState({});
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [crop, setCrop] = useState("Potato");

  async function loadForum() {
    const [{ data: postRows }, { data: replyRows }] = await Promise.all([
      supabase.from("forum_posts").select("*").order("created_at", { ascending: false }),
      supabase.from("forum_replies").select("*").order("created_at", { ascending: true }),
    ]);

    setPosts(postRows || []);
    const grouped = {};
    (replyRows || []).forEach((r) => {
      if (!grouped[r.post_id]) grouped[r.post_id] = [];
      grouped[r.post_id].push(r);
    });
    setReplies(grouped);
  }

  useEffect(() => {
    loadForum();
  }, []);

  async function handleNewPost(e) {
    e.preventDefault();
    if (!user) {
      toast.warning("Please log in to post a question.");
      return;
    }
    const { error } = await supabase.from("forum_posts").insert({
      user_id: user.id,
      author_name: displayName,
      title: title.trim(),
      body: body.trim(),
      crop,
    });

    if (error) {
      toast.error(error.message);
    } else {
      setTitle("");
      setBody("");
      toast.success("Question posted!");
      loadForum();
    }
  }

  async function handleReply(postId) {
    if (!user) {
      toast.warning("Please log in to reply.");
      return;
    }
    const text = (replyText[postId] || "").trim();
    if (!text) return;

    const { error } = await supabase.from("forum_replies").insert({
      post_id: postId,
      user_id: user.id,
      author_name: displayName,
      body: text,
    });

    if (error) {
      toast.error(error.message);
    } else {
      setReplyText((prev) => ({ ...prev, [postId]: "" }));
      loadForum();
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h2 className="h4 mb-1">Grower Community Forum</h2>
        <p className="text-muted small mb-0">
          Ask questions, share recovery tips, and learn from other farmers &amp; gardeners.
        </p>
      </div>

      {/* New Post Form */}
      <div className="glm-card mb-4">
        <h3 className="h6 fw-bold mb-3">Ask a Question</h3>
        <form onSubmit={handleNewPost} className="row g-3">
          <div className="col-md-8">
            <input
              className="form-control"
              placeholder="Question title (e.g. Brown rings on lower potato leaves)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <select className="form-select" value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option value="Potato">Potato</option>
              <option value="Bell Pepper">Bell Pepper (Capsicum)</option>
              <option value="General">General Care</option>
            </select>
          </div>
          <div className="col-12">
            <textarea
              className="form-control"
              rows="2"
              placeholder="Describe symptoms, watering schedule, or weather conditions..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
          <div className="col-12">
            <button type="submit" className="glm-btn-primary py-2 px-4">Post Question</button>
          </div>
        </form>
      </div>

      {/* Posts Feed */}
      {posts.length === 0 ? (
        <div className="glm-card text-center py-5">
          <Users size={36} className="text-muted mb-2" />
          <h3 className="h6 mb-1">No posts yet</h3>
          <p className="small text-muted mb-0">Be the first to start a discussion above!</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {posts.map((post) => (
            <div key={post.id} className="glm-card">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span className="glm-chip glm-chip-green">{post.crop}</span>
                <span className="small fw-semibold">{post.author_name || "Grower"}</span>
                <span className="small text-muted">
                  · {new Date(post.created_at).toLocaleDateString()}
                </span>
              </div>
              <h3 className="h6 fw-bold mb-1">{post.title}</h3>
              <p className="small text-muted mb-3">{post.body}</p>

              {/* Replies */}
              <div className="border-top pt-3">
                <div className="small fw-semibold text-muted mb-2 d-flex align-items-center gap-1">
                  <MessageCircle size={14} /> {(replies[post.id] || []).length} Replies
                </div>
                {(replies[post.id] || []).map((r) => (
                  <div key={r.id} className="bg-light rounded-3 p-2 mb-2 small">
                    <strong>{r.author_name || "Grower"}: </strong>
                    {r.body}
                  </div>
                ))}
                <div className="d-flex gap-2 mt-2">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Write a helpful reply..."
                    value={replyText[post.id] || ""}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-success px-3"
                    onClick={() => handleReply(post.id)}
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}