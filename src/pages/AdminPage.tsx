import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Search,
  CheckCircle2,
  X,
  AlertCircle,
  Database
} from 'lucide-react';
import { SignItem, SignCategory } from '../types';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AdminPage: React.FC = () => {
  const { user, switchDemoUser } = useAuth();
  const [signs, setSigns] = useState<SignItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSign, setEditingSign] = useState<SignItem | null>(null);

  // Form Fields
  const [word, setWord] = useState('');
  const [gloss, setGloss] = useState('');
  const [category, setCategory] = useState<SignCategory>('verbs');
  const [description, setDescription] = useState('');
  const [handshape, setHandshape] = useState('');
  const [movement, setMovement] = useState('');
  const [facialExpression, setFacialExpression] = useState('');
  const [twoHanded, setTwoHanded] = useState(false);
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [exampleEnglish, setExampleEnglish] = useState('');
  const [exampleISL, setExampleISL] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const loadSigns = async () => {
    setIsLoading(true);
    try {
      const res = await apiService.getSigns({ search, category: categoryFilter });
      setSigns(res.signs);
    } catch (err) {
      console.error('Failed to load signs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSigns();
  }, [search, categoryFilter]);

  const openAddModal = () => {
    setEditingSign(null);
    setWord('');
    setGloss('');
    setCategory('verbs');
    setDescription('');
    setHandshape('Open flat palm');
    setMovement('Move forward from chest');
    setFacialExpression('');
    setTwoHanded(false);
    setDifficulty('beginner');
    setExampleEnglish('');
    setExampleISL('');
    setTagsInput('');
    setImageUrl('');
    setIsModalOpen(true);
  };

  const openEditModal = (sign: SignItem) => {
    setEditingSign(sign);
    setWord(sign.word);
    setGloss(sign.gloss);
    setCategory(sign.category);
    setDescription(sign.description);
    setHandshape(sign.handshape);
    setMovement(sign.movement);
    setFacialExpression(sign.facialExpression || '');
    setTwoHanded(sign.twoHanded);
    setDifficulty(sign.difficulty);
    setExampleEnglish(sign.exampleEnglish || '');
    setExampleISL(sign.exampleISL || '');
    setTagsInput(sign.tags ? sign.tags.join(', ') : '');
    setImageUrl(sign.imageUrl || '');
    setIsModalOpen(true);
  };

  const handleSaveSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !gloss.trim() || !description.trim()) {
      alert('Word, ISL Gloss, and Execution Description are required.');
      return;
    }

    const tagsArray = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const signPayload: Partial<SignItem> = {
      word: word.trim().toLowerCase(),
      gloss: gloss.trim().toUpperCase(),
      category,
      description: description.trim(),
      handshape: handshape.trim(),
      movement: movement.trim(),
      facialExpression: facialExpression.trim(),
      twoHanded,
      difficulty,
      exampleEnglish: exampleEnglish.trim(),
      exampleISL: exampleISL.trim(),
      tags: tagsArray.length > 0 ? tagsArray : [word.toLowerCase()],
      imageUrl: imageUrl.trim() || undefined,
    };

    try {
      if (editingSign) {
        await apiService.updateSign(editingSign.id, signPayload);
        setStatusMessage(`Updated sign "${signPayload.gloss}" successfully.`);
      } else {
        await apiService.createSign(signPayload);
        setStatusMessage(`Added new sign "${signPayload.gloss}" to dictionary.`);
      }
      setIsModalOpen(false);
      loadSigns();
      setTimeout(() => setStatusMessage(''), 4000);
    } catch (err: any) {
      alert('Failed to save sign: ' + err.message);
    }
  };

  const handleDelete = async (id: string, glossName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${glossName}" from the ISL dataset?`)) return;
    try {
      await apiService.deleteSign(id);
      setStatusMessage(`Deleted sign "${glossName}".`);
      loadSigns();
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: any) {
      alert('Failed to delete sign: ' + err.message);
    }
  };

  const handleResetSeed = async () => {
    if (!window.confirm('Restore ISL dictionary to standard verified curriculum? Any custom additions will be reset.')) return;
    try {
      const res = await apiService.seedDatabase();
      setStatusMessage(res.message);
      loadSigns();
      setTimeout(() => setStatusMessage(''), 4000);
    } catch (err: any) {
      alert('Failed to reset dataset: ' + err.message);
    }
  };

  const categories: SignCategory[] = [
    'greetings', 'pronouns', 'questions', 'family', 'verbs',
    'emotions', 'emergency', 'food', 'time', 'numbers', 'places'
  ];

  return (
    <div className="space-y-8">
      {/* Header Deck */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            ISL Dataset Management & Curator Studio
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            Sign Language Dataset Admin
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Maintain and expand the Indian Sign Language lexicon. Add new verified gesture representations, edit movement instructions, and manage vocabulary metadata.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          {user?.role !== 'admin' && (
            <button
              onClick={() => switchDemoUser('admin')}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 transition-colors"
            >
              Enable Admin Mode
            </button>
          )}

          <button
            onClick={handleResetSeed}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
            title="Reset to default curated ISL dataset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Sign</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Dataset Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-400 block mb-1">Total Curated Signs</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 font-mono">
            {signs.length}
          </span>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-400 block mb-1">Two-Handed Signs</span>
          <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
            {signs.filter(s => s.twoHanded).length}
          </span>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-400 block mb-1">One-Handed Signs</span>
          <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
            {signs.filter(s => !s.twoHanded).length}
          </span>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-xs text-slate-400 block mb-1">Curated Categories</span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 font-mono">
            {categories.length}
          </span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search dataset by word, gloss, or tags..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 capitalize"
        >
          <option value="all">All Categories</option>
          {categories.map(c => (
            <option key={c} value={c} className="capitalize">
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table of Signs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
              <tr>
                <th className="px-5 py-3">Gloss (ISL)</th>
                <th className="px-4 py-3">English Word</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Hands</th>
                <th className="px-4 py-3">Movement Summary</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {signs.map(sign => (
                <tr key={sign.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-3.5 font-bold font-mono text-slate-900 dark:text-slate-100">
                    {sign.gloss}
                  </td>
                  <td className="px-4 py-3.5 capitalize text-slate-700 dark:text-slate-300">
                    {sign.word}
                  </td>
                  <td className="px-4 py-3.5 capitalize text-slate-500 dark:text-slate-400">
                    {sign.category}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                    {sign.twoHanded ? '2 Hands' : '1 Hand'}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                    {sign.movement}
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2 shrink-0">
                    <button
                      onClick={() => openEditModal(sign)}
                      className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-600 transition-colors"
                      title="Edit sign"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(sign.id, sign.gloss)}
                      className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete sign"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Sign Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-1">
              {editingSign ? `Edit Sign: ${editingSign.gloss}` : 'Add New Sign Representation'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Enter Indian Sign Language parameters according to standard linguistic criteria.
            </p>

            <form onSubmit={handleSaveSign} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    English Word
                  </label>
                  <input
                    type="text"
                    required
                    value={word}
                    onChange={e => setWord(e.target.value)}
                    placeholder="e.g. library"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    ISL Gloss
                  </label>
                  <input
                    type="text"
                    required
                    value={gloss}
                    onChange={e => setGloss(e.target.value.toUpperCase())}
                    placeholder="e.g. LIBRARY"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as SignCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 capitalize"
                  >
                    {categories.map(c => (
                      <option key={c} value={c} className="capitalize">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Hands Required
                  </label>
                  <select
                    value={twoHanded ? 'two' : 'one'}
                    onChange={e => setTwoHanded(e.target.value === 'two')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="one">One-Handed</option>
                    <option value="two">Two-Handed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={e => setDifficulty(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 capitalize"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Execution Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Detailed anatomical guide of hand formation and position..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Handshape
                  </label>
                  <input
                    type="text"
                    value={handshape}
                    onChange={e => setHandshape(e.target.value)}
                    placeholder="e.g. Open flat B-handshape"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Movement & Trajectory
                  </label>
                  <input
                    type="text"
                    value={movement}
                    onChange={e => setMovement(e.target.value)}
                    placeholder="e.g. Gentle outward arc from shoulder"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Facial Expression (Non-Manual Marker)
                </label>
                <input
                  type="text"
                  value={facialExpression}
                  onChange={e => setFacialExpression(e.target.value)}
                  placeholder="e.g. Inquisitive head tilt, furrowed brows"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Example English Sentence
                  </label>
                  <input
                    type="text"
                    value={exampleEnglish}
                    onChange={e => setExampleEnglish(e.target.value)}
                    placeholder="e.g. Where is the library?"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Example ISL Equivalent
                  </label>
                  <input
                    type="text"
                    value={exampleISL}
                    onChange={e => setExampleISL(e.target.value.toUpperCase())}
                    placeholder="e.g. LIBRARY WHERE?"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tags & Synonyms (Comma Separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="e.g. books, study, reading room"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Photorealistic Hand Gesture Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="e.g. /src/assets/images/isl_hand_hello_1793961980276.jpg"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition-colors shadow-xs"
                >
                  {editingSign ? 'Update Sign' : 'Save Sign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
