import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { io } from 'socket.io-client';
import { ChevronLeft, Share2, Save, Loader2, Code2, Globe, PenLine } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../api/axios';

const EditorPage = () => {
  const { id: snippetId } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [title, setTitle] = useState("Untitled Project"); // New State for Title
  const [fetching, setFetching] = useState(true);
  const socketRef = useRef(null);

  const languages = ["javascript", "python", "cpp", "java", "html", "css", "json", "typescript"];

  useEffect(() => {
    const getSnippetData = async () => {
      try {
        const { data } = await API.get(`/snippets/${snippetId}`);
        setCode(data.code || "// Start coding your masterpiece...");
        setLanguage(data.language || "javascript");
        setTitle(data.title || "Untitled Project"); // Fetching Title
        setFetching(false);
      } catch (err) {
        toast.error("Session expired or invalid");
        navigate('/dashboard');
      }
    };
    getSnippetData();
  }, [snippetId, navigate]);

  useEffect(() => {
    // Socket initialization
    socketRef.current = io("http://localhost:5000");
    socketRef.current.emit("join-session", snippetId);

    socketRef.current.on("receive-changes", (newCode) => {
      setCode((prev) => (prev !== newCode ? newCode : prev));
    });

    socketRef.current.on("receive-language", (newLang) => {
      setLanguage(newLang);
      toast(`Language switched to ${newLang.toUpperCase()}`, {
        icon: '⚙️',
        style: { borderRadius: '10px', background: '#1a1a1a', color: '#fff', fontSize: '10px' }
      });
    });

    return () => socketRef.current.disconnect();
  }, [snippetId]);

  const handleEditorChange = (value) => {
    setCode(value);
    socketRef.current.emit("send-changes", { snippetId, code: value });
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    socketRef.current.emit("send-language", { snippetId, language: newLang });
  };

  const handleSave = async () => {
    const loadingToast = toast.loading("Syncing with cloud...");
    try {
      await API.put(`/snippets/${snippetId}`, { code, language });
      toast.success("Changes deployed!", { id: loadingToast });
    } catch (err) {
      toast.error("Failed to sync changes", { id: loadingToast });
    }
  };

  if (fetching) return (
    <div className="h-screen bg-[#050505] flex flex-col items-center justify-center">
      <div className="relative">
        <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
        <div className="absolute inset-0 blur-2xl bg-red-600/30 animate-pulse"></div>
      </div>
      <p className="text-gray-700 mt-6 font-mono text-[9px] uppercase tracking-[0.5em]">Establishing Connection</p>
    </div>
  );

  return (
    <div className="h-screen bg-[#050505] flex flex-col overflow-hidden selection:bg-red-500/30">
      
      {/* --- Luxury Editorial Navbar --- */}
      <nav className="h-20 border-b border-white/[0.03] flex items-center justify-between px-8 bg-black/40 backdrop-blur-2xl z-50">
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/dashboard')}
            className="group p-3 bg-white/[0.03] hover:bg-red-600 rounded-2xl text-gray-500 hover:text-white transition-all border border-white/5 active:scale-95 shadow-xl"
          >
            <ChevronLeft size={20} />
          </button>
          
          <div className="h-8 w-[1px] bg-white/10 hidden sm:block" />

          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-0.5">
               <PenLine size={10} className="text-red-600" />
               <h2 className="text-[10px] font-black text-gray-500 tracking-[0.3em] uppercase italic">Workspace</h2>
            </div>
            {/* Dynamic Title Display */}
            <h1 className="text-lg font-black text-white tracking-tighter uppercase italic leading-none">
              {title}<span className="text-red-600">.</span>
            </h1>
          </div>
        </div>

        {/* --- Controls Suite --- */}
        <div className="flex items-center gap-4">
          
          {/* Language Selector (Glassmorphic) */}
          <div className="hidden lg:flex items-center gap-3 bg-white/[0.02] px-4 py-2.5 rounded-2xl border border-white/[0.05] hover:border-red-600/30 transition-all">
            <Globe size={14} className="text-red-600" />
            <select 
              value={language} 
              onChange={handleLanguageChange}
              className="bg-transparent text-[11px] font-black text-gray-300 focus:outline-none cursor-pointer hover:text-white transition-colors capitalize appearance-none tracking-widest uppercase"
            >
              {languages.map(lang => (
                <option key={lang} value={lang} className="bg-[#0f0f0f] text-white">{lang}</option>
              ))}
            </select>
          </div>

          <div className="h-6 w-[1px] bg-white/10 hidden md:block" />

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Invite link copied");
              }}
              className="p-3 bg-white/[0.03] hover:bg-white/[0.08] text-gray-400 hover:text-white rounded-2xl border border-white/5 transition-all active:scale-95"
              title="Share Workspace"
            >
              <Share2 size={18} />
            </button>
            
            <button 
              onClick={handleSave}
              className="group relative overflow-hidden bg-white text-black hover:bg-red-600 hover:text-white px-8 py-3 rounded-2xl text-[10px] font-black tracking-[0.2em] uppercase transition-all shadow-2xl active:scale-95 flex items-center gap-3"
            >
              <Save size={16} /> Save Changes
            </button>
          </div>
        </div>
      </nav>

      {/* --- Monaco Surface --- */}
      <div className="flex-1 w-full bg-[#050505] relative group">
        {/* Subtle Glow Overlay */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600/20 to-transparent z-10" />
        
        <Editor
          height="calc(100vh - 80px)"
          theme="vs-dark"
          language={language}
          value={code}
          onChange={handleEditorChange}
          options={{
            fontSize: 15,
            minimap: { enabled: false },
            automaticLayout: true,
            wordWrap: "on",
            padding: { top: 30, bottom: 30 },
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineHeight: 2,
            cursorSmoothCaretAnimation: "on",
            cursorBlinking: "smooth",
            renderLineHighlight: "all",
            backgroundColor: "#050505",
            scrollbar: {
                verticalScrollbarSize: 4,
                horizontalScrollbarSize: 4,
            }
          }}
        />
      </div>
    </div>
  );
};

export default EditorPage;