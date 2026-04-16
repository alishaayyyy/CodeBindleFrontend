import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { 
  Plus, Code2, Trash2, ExternalLink, Loader2, 
  FolderSearch, LogOut, LayoutGrid, Zap 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({ username: "", email: "" });
  const navigate = useNavigate();

  const fetchSnippets = async () => {
    try {
      const snippetRes = await API.get('/snippets');
      setSnippets(snippetRes.data);

      // --- FIXED: LocalStorage key updated to "profile" ---
      const storedUser = JSON.parse(localStorage.getItem("profile")); 
      if (storedUser) {
        setUserData({
          username: storedUser.username || "",
          email: storedUser.email || ""
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Session sync failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSnippets();
  }, []);

  const handleDelete = async (e, id, title) => {
    e.stopPropagation(); 
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await API.delete(`/snippets/${id}`);
        setSnippets(snippets.filter(snippet => snippet._id !== id));
        toast.success("Snippet deleted successfully");
      } catch (err) {
        console.error(err);
        toast.error("Failed to delete snippet");
      }
    }
  };

  const createNewSnippet = async () => {
    const projectName = window.prompt("Enter a name for your project:", "New Masterpiece");
    if (projectName === null) return;
    const finalTitle = projectName.trim() || "Untitled Project";

    try {
      const { data } = await API.post('/snippets', {
        title: finalTitle,
        code: "// Start coding your masterpiece...",
        language: "javascript"
      });
      toast.success(`"${finalTitle}" created!`);
      navigate(`/editor/${data._id}`);
    } catch (err) {
      toast.error("Failed to create project");
    }
  };

  // --- FIXED: Logout Logic updated for "profile" key ---
  const handleLogout = () => {
    localStorage.removeItem("profile");
    localStorage.clear(); 

    toast.success("Logged out successfully");

    setTimeout(() => {
      window.location.href = "/login";
    }, 800);
  };

  if (loading) return (
    <div className="h-screen bg-[#050505] flex flex-col items-center justify-center">
      <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
    </div>
  );

  const displayIdentity = userData.username || userData.email.split('@')[0] || "User";
  const initial = (userData.username || userData.email || "A").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-red-500/30">
      
      {/* Navbar */}
      <nav className="h-20 border-b border-white/[0.03] bg-black/40 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-[100]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.3)]">
            <Zap size={18} fill="white" />
          </div>
          <h1 className="text-lg font-black tracking-tighter uppercase italic">Bindle<span className="text-red-600">.</span></h1>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 px-4 py-2 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
            <div className="flex flex-col items-end mr-1">
              <span className="text-[11px] font-bold text-white leading-none uppercase tracking-wider">
                {displayIdentity}
              </span>
              <span className="text-[9px] text-gray-600 font-mono mt-1 lowercase">
                {userData.email}
              </span>
            </div>
            
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-xs font-black shadow-lg shadow-red-900/20 uppercase text-white">
              {initial}
            </div>

            <div className="h-4 w-[1px] bg-white/10 mx-1" />
            
            <button onClick={handleLogout} className="p-1.5 text-gray-500 hover:text-red-500 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
               <LayoutGrid size={14} className="text-red-600" />
               <span className="text-[10px] font-black tracking-[0.4em] text-gray-700 uppercase italic">Repository Control</span>
            </div>
            <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-[0.9]">
               System <br/> <span className="text-zinc-900">Archive.</span>
            </h2>
          </div>
          
          <button 
            onClick={createNewSnippet}
            className="group relative bg-white text-black px-12 py-4 rounded-2xl flex items-center gap-3 font-black text-[10px] tracking-[0.2em] uppercase transition-all hover:bg-red-600 hover:text-white active:scale-95 shadow-xl shadow-white/5"
          >
            <Plus size={16} /> Create Snippet
          </button>
        </div>

        {snippets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {snippets.map((snippet) => (
              <div 
                key={snippet._id} 
                className="group bg-[#0a0a0a] border border-white/[0.03] p-8 rounded-[2.5rem] hover:border-red-600/40 transition-all cursor-pointer flex flex-col justify-between h-[280px] relative overflow-hidden"
                onClick={() => navigate(`/editor/${snippet._id}`)}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-10 h-10 bg-white/[0.03] rounded-2xl flex items-center justify-center text-zinc-500 group-hover:text-red-500 transition-colors">
                      <Code2 size={20} />
                    </div>
                    <button 
                      onClick={(e) => handleDelete(e, snippet._id, snippet.title)}
                      className="p-2 text-gray-800 hover:text-red-600 transition-colors relative z-20"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-red-500 transition-colors truncate">
                    {snippet.title}
                  </h3>
                  <p className="text-gray-700 text-[10px] font-mono line-clamp-3 leading-relaxed italic uppercase">
                    {snippet.code?.substring(0, 100) || "Empty workspace..."}
                  </p>
                </div>

                <div className="pt-6 border-t border-white/[0.03] flex items-center justify-between">
                    <span className="text-[9px] font-black text-gray-800 uppercase tracking-widest">{snippet.language}</span>
                    <ExternalLink size={14} className="text-gray-800 group-hover:text-red-600 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 border border-white/[0.02] rounded-[4rem] bg-white/[0.01]">
            <FolderSearch size={40} className="text-zinc-900 mb-4" />
            <h3 className="text-xl font-black uppercase italic tracking-tighter text-zinc-900 text-center">No Codes Yet.</h3>
            <button 
              onClick={createNewSnippet}
              className="mt-6 text-red-600 text-[10px] font-black uppercase tracking-[0.3em] hover:tracking-[0.5em] transition-all"
            >
              + Initialize First Snippet
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;