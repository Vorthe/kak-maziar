import { useState } from 'react';
import api from '../api';

export default function UserProfile() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // ۱. آپلود آواتار
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append('avatar', selectedFile);
    try {
      await api.post('/api/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('Avatar updated successfully!');
      window.location.reload(); 
    } catch (err) {
      setError('Failed to upload avatar.');
    }
  };

  // ۲. تغییر نام و ایمیل
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/api/profile', { name, email });
      setMessage('Profile updated successfully!');
      window.location.reload();
    } catch (err) {
      setError('Failed to update profile.');
    }
  };

  // ۳. تغییر رمز عبور
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match.');
    }
    try {
      await api.put('/api/profile/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setMessage('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password.');
    }
  };

  return (
    <div className="bg-[#F4EBD9] min-h-screen py-10 px-4 font-['Lora']">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-['Cinzel'] text-[#3E2723] text-center mb-8">My Profile</h1>
        
        {message && <div className="bg-green-100 text-green-700 p-4 rounded-lg text-center">{message}</div>}
        {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg text-center">{error}</div>}

        {/* آپلود آواتار */}
        <div className="bg-[#FDFBF7] border border-[#E0C8A8] rounded-xl p-6 shadow-sm text-center">
          <h2 className="text-xl font-['Cinzel'] mb-4 text-[#3E2723]">Profile Picture</h2>
          <input type="file" accept="image/*" onChange={handleFileChange} className="w-full p-2 border border-[#E0C8A8] rounded bg-white" />
          <button
            onClick={handleAvatarUpload}
            disabled={!selectedFile}
            className="mt-4 w-full bg-[#7B241C] text-[#F4EBD9] p-3 rounded-md font-['Cinzel'] hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all disabled:opacity-50"
          >
            Upload Avatar
          </button>
        </div>

        {/* تغییر نام و ایمیل */}
        <form onSubmit={handleUpdateProfile} className="bg-[#FDFBF7] border border-[#E0C8A8] rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-['Cinzel'] mb-4 text-[#3E2723]">Update Info</h2>
          <input type="text" placeholder="New Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border border-[#E0C8A8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#7B241C]" required />
          <input type="email" placeholder="New Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border border-[#E0C8A8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#7B241C]" required />
          <button type="submit" className="w-full bg-[#7B241C] text-[#F4EBD9] p-3 rounded-md font-['Cinzel'] hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all">Save Info</button>
        </form>

        {/* تغییر رمز */}
        <form onSubmit={handleUpdatePassword} className="bg-[#FDFBF7] border border-[#E0C8A8] rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-['Cinzel'] mb-4 text-[#3E2723]">Change Password</h2>
          <input type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full p-3 border border-[#E0C8A8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#7B241C]" required />
          <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-3 border border-[#E0C8A8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#7B241C]" required />
          <input type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 border border-[#E0C8A8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#7B241C]" required />
          <button type="submit" className="w-full bg-[#7B241C] text-[#F4EBD9] p-3 rounded-md font-['Cinzel'] hover:bg-[#D4AF37] hover:text-[#3E2723] transition-all">Update Password</button>
        </form>
      </div>
    </div>
  );
}