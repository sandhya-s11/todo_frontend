import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/tasks';

const Avatar = ({ name }) => {
  const initials = name ? name.slice(0, 2).toUpperCase() : '??';
  return (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow">
      {initials}
    </div>
  );
};

const TaskManager = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [toast, setToast] = useState({ msg: '', type: 'success' });
  const [showProfile, setShowProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ username: '', department: '', year: '', age: '' });
  const [profileError, setProfileError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'success' }), 3000);
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API}/gettodo`);
      setTasks(res.data);
    } catch {
      navigate('/login');
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  useEffect(() => {
    if (user) setProfileForm({ username: user.username || '', department: user.department || '', year: user.year || '', age: user.age || '' });
  }, [user]);

  const handleAdd = async () => {
    if (!taskInput.trim()) return;
    try {
      await axios.post(`${API}/addtodo`, { tasks: taskInput });
      setTaskInput('');
      showToast('Task added successfully!');
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add task.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/deletetodo/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setDeleteConfirm(null);
      showToast('Task deleted.');
    } catch {
      showToast('Failed to delete task.', 'error');
    }
  };

  const handleUpdate = async (id) => {
    if (!editText.trim()) return;
    try {
      const res = await axios.patch(`${API}/updatetodo/${id}`, { tasks: editText });
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
      setEditingId(null);
      showToast('Task updated!');
    } catch {
      showToast('Failed to update task.', 'error');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileError('');
    try {
      await updateUser({ ...profileForm, year: Number(profileForm.year), age: Number(profileForm.age) });
      showToast('Profile updated!');
      setShowProfile(false);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Update failed.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex justify-between items-center shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✅</span>
          <span className="text-lg font-extrabold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">TaskFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5">
            <Avatar name={user?.username} />
            <div className="text-xs">
              <p className="font-semibold text-gray-800">{user?.username}</p>
              <p className="text-gray-400">{user?.department}</p>
            </div>
          </div>
          <button onClick={() => setShowProfile(true)}
            className="flex items-center gap-1.5 text-sm text-violet-600 border border-violet-200 hover:bg-violet-50 px-3 py-1.5 rounded-full transition font-medium">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profile
          </button>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-1.5 text-sm text-red-500 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-full transition font-medium">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto w-full p-6 flex-1">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {tasks.length === 0 ? 'No tasks yet' : `${tasks.length} task${tasks.length > 1 ? 's' : ''} total`}
          </p>
        </div>

        {/* Add Task */}
        <div className="flex gap-2 mb-6 bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Add a new task and press Enter..."
            className="flex-1 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none bg-transparent"
          />
          <button onClick={handleAdd}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition shadow-sm flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add
          </button>
        </div>

        {/* Task List */}
        {tasks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-500 font-medium">No tasks yet</p>
            <p className="text-gray-400 text-sm mt-1">Add your first task above to get started</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {tasks.map((task, idx) => (
              <li key={task._id}
                className="group bg-white border border-gray-100 rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-sm hover:shadow-md hover:border-violet-100 transition-all">
                {/* Index badge */}
                <span className="w-6 h-6 rounded-full bg-violet-50 text-violet-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>

                {editingId === task._id ? (
                  <>
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdate(task._id)}
                      autoFocus
                      className="flex-1 border border-violet-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-violet-50"
                    />
                    <button onClick={() => handleUpdate(task._id)}
                      className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium transition">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)}
                      className="text-xs border border-gray-200 text-gray-500 hover:bg-gray-50 px-3 py-1.5 rounded-lg transition">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-gray-700 text-sm">{task.tasks}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingId(task._id); setEditText(task.tasks); }}
                        className="p-1.5 text-violet-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition"
                        title="Edit">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button onClick={() => setDeleteConfirm(task._id)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Toast */}
      {toast.msg && (
        <div className={`fixed bottom-6 right-6 flex items-center gap-2 text-white text-sm px-5 py-3 rounded-2xl shadow-xl z-50 transition-all
          ${toast.type === 'error' ? 'bg-red-500' : 'bg-gradient-to-r from-violet-600 to-indigo-600'}`}>
          <span>{toast.type === 'error' ? '❌' : '✅'}</span>
          {toast.msg}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Delete Task?</h3>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-sm font-medium transition">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl text-sm font-semibold transition">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Modal header */}
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <Avatar name={user?.username} />
                <div>
                  <p className="font-bold">{user?.username}</p>
                  <p className="text-violet-200 text-xs">{user?.email}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Edit Profile</h3>

              {profileError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 mb-4 text-sm">
                  <span>⚠️</span><span>{profileError}</span>
                </div>
              )}

              <form onSubmit={handleProfileUpdate} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'username', label: 'Username' },
                    { name: 'department', label: 'Department' },
                    { name: 'year', label: 'Year', type: 'number' },
                    { name: 'age', label: 'Age', type: 'number' },
                  ].map(({ name, label, type = 'text' }) => (
                    <div key={name}>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
                      <input
                        type={type}
                        value={profileForm[name]}
                        onChange={(e) => setProfileForm({ ...profileForm, [name]: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:bg-white transition"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="submit"
                    className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition shadow-sm">
                    Save Changes
                  </button>
                  <button type="button" onClick={() => setShowProfile(false)}
                    className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-sm font-medium transition">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;
