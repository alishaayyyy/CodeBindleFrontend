import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserPlus } from 'lucide-react';
import API from '../api/axios';
import toast from 'react-hot-toast';

const Signup = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', formData);
      toast.success("Account created! Please login.");
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed!");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      {/* Red Glow Effect */}
      <div className="absolute w-72 h-72 bg-red-600 rounded-full blur-[130px] opacity-20 bottom-10 right-10"></div>
      
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative z-10">
        <h2 className="text-3xl font-bold text-white mb-2 text-center">
          Join the <span className="text-red-500">Club</span>
        </h2>
        <p className="text-gray-400 text-center mb-8 text-sm">Create an account to start collaborating</p>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Username Field */}
          <div className="relative text-white">
            <User className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
            <input 
              type="text" required
              placeholder="Full Name"
              className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-10 focus:border-red-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          {/* Email Field */}
          <div className="relative text-white">
            <Mail className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
            <input 
              type="email" required
              placeholder="Email Address"
              className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-10 focus:border-red-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          {/* Password Field */}
          <div className="relative text-white">
            <Lock className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
            <input 
              type="password" required
              placeholder="Password"
              className="w-full bg-black/40 border border-white/10 rounded-lg py-3 px-10 focus:border-red-500 outline-none transition-all"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-900/20 mt-4">
            <UserPlus size={20} /> Create Account
          </button>
        </form>

        <p className="text-gray-500 text-center mt-6 text-sm">
          Already have an account? <Link to="/login" className="text-red-400 hover:text-red-300">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;