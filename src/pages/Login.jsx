import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', formData);
      login(data);
      toast.success("Welcome back!");
      navigate('/dashboard'); // Login ke baad dashboard bhej do
    } catch (err) {
      toast.error(err.response?.data || "Login failed!");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="absolute w-64 h-64 bg-red-600 rounded-full blur-[120px] opacity-20 top-10 left-10"></div>
      
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative z-10">
        <h2 className="text-3xl font-bold text-white mb-2 text-center">Welcome <span className="text-red-500">Back</span></h2>
        
        <form className="space-y-6 mt-8" onSubmit={handleSubmit}>
          <div className="relative text-white">
            <Mail className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
            <input 
              type="email" required
              placeholder="Email Address"
              className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-10 focus:border-red-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="relative text-white">
            <Lock className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
            <input 
              type="password" required
              placeholder="Password"
              className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-10 focus:border-red-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
            <LogIn size={20} /> Login
          </button>
        </form>

        <p className="text-gray-500 text-center mt-6 text-sm">
          Don't have an account? <Link to="/signup" className="text-red-400">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;