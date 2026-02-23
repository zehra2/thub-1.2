'use client'

import { useState, useEffect } from 'react'
import {
    Plus, HelpCircle, Trash2, Edit2, GripVertical,
    Save, X, ChevronRight, Loader2, AlertCircle, Eye
} from 'lucide-react'

interface Category {
    id: string
    name: string
    minBudget?: number
    maxBudget?: number
    defaultBudget?: number
}

interface Question {
    id: string
    categoryId: string
    questionText: string
    questionType: 'TEXT' | 'NUMBER' | 'BOOLEAN' | 'SELECT' | 'MULTISELECT'
    options?: string[] // Array of strings for Json field
    isRequired: boolean
    displayOrder: number
}

export default function AdminQuestionsPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
    const [questions, setQuestions] = useState<Question[]>([])
    const [loading, setLoading] = useState(true)
    const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null)
    const [showPreview, setShowPreview] = useState(false)

    useEffect(() => {
        fetchCategories()
    }, [])

    useEffect(() => {
        if (selectedCategory) {
            fetchQuestions(selectedCategory.id)
        } else {
            setQuestions([])
        }
    }, [selectedCategory?.id])

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories')
            const data = await res.json()
            if (data.success) {
                setCategories(data.data)
                if (data.data.length > 0) {
                    setSelectedCategory(data.data[0])
                }
            }
        } catch (err) {
            console.error('Failed to fetch categories:', err)
        } finally {
            setLoading(false)
        }
    }

    const fetchQuestions = async (categoryId: string) => {
        setLoading(true)
        try {
            const res = await fetch(`/api/admin/questions?categoryId=${categoryId}`)
            const data = await res.json()
            if (data.success) {
                setQuestions(data.data)
            }
        } catch (err) {
            console.error('Failed to fetch questions:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveCategorySettings = async () => {
        if (!selectedCategory) return
        try {
            const res = await fetch(`/api/admin/categories/${selectedCategory.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    minBudget: selectedCategory.minBudget,
                    maxBudget: selectedCategory.maxBudget,
                    defaultBudget: selectedCategory.defaultBudget
                })
            })
            const data = await res.json()
            if (data.success) {
                setCategories(categories.map(c => c.id === data.data.id ? data.data : c))
                alert('Category settings saved successfully!')
            }
        } catch (err) {
            console.error('Failed to save category settings:', err)
        }
    }

    const handleSaveQuestion = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingQuestion || !selectedCategory) return

        const method = editingQuestion.id ? 'PATCH' : 'POST'
        const url = editingQuestion.id ? `/api/admin/questions/${editingQuestion.id}` : '/api/admin/questions'

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...editingQuestion,
                    categoryId: selectedCategory.id,
                    displayOrder: editingQuestion.displayOrder || questions.length
                })
            })
            const data = await res.json()
            if (data.success) {
                if (editingQuestion.id) {
                    setQuestions(questions.map(q => q.id === data.data.id ? data.data : q))
                } else {
                    setQuestions([...questions, data.data])
                }
                setEditingQuestion(null)
            }
        } catch (err) {
            console.error('Failed to save question:', err)
        }
    }

    const handleDeleteQuestion = async (id: string) => {
        if (!confirm('Are you sure you want to delete this question?')) return

        try {
            const res = await fetch(`/api/admin/questions/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setQuestions(questions.filter(q => q.id !== id))
            }
        } catch (err) {
            console.error('Failed to delete question:', err)
        }
    }

    if (loading && categories.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Question Builder</h1>
                    <p className="text-gray-600">Configure dynamic questions for category request forms</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowPreview(true)}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-all"
                    >
                        <Eye className="w-4 h-4" />
                        Preview Form
                    </button>
                    <button
                        onClick={() => setEditingQuestion({
                            questionText: '',
                            questionType: 'TEXT',
                            isRequired: true,
                            displayOrder: questions.length
                        })}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-lg shadow-blue-200 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Add Question
                    </button>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Categories List */}
                <div className="w-full md:w-64 flex-shrink-0 bg-white rounded-xl shadow-lg overflow-hidden border">
                    <div className="p-4 bg-gray-50 border-b">
                        <h2 className="font-bold text-gray-900 uppercase text-xs tracking-wider">Categories</h2>
                    </div>
                    <div className="divide-y max-h-[600px] overflow-y-auto">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat)}
                                className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition-colors ${selectedCategory?.id === cat.id
                                    ? 'bg-blue-50 text-blue-700 font-bold border-l-4 border-blue-600'
                                    : 'hover:bg-gray-50 text-gray-700'
                                    }`}
                            >
                                {cat.name}
                                <ChevronRight className={`w-4 h-4 ${selectedCategory?.id === cat.id ? 'opacity-100' : 'opacity-0'}`} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Questions Builder & Category Settings */}
                <div className="flex-1 space-y-6">
                    {!selectedCategory ? (
                        <div className="bg-white rounded-xl p-12 text-center border-2 border-dashed border-gray-300">
                            <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900">Select a Category</h3>
                            <p className="text-gray-600">Choose a category from the left to start building its request form questions.</p>
                        </div>
                    ) : (
                        <>
                            {/* Category Settings Section */}
                            <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
                                <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                                    <h3 className="font-bold text-gray-900">
                                        Budget Settings for <span className="text-blue-600">{selectedCategory.name}</span>
                                    </h3>
                                    <button
                                        onClick={handleSaveCategorySettings}
                                        className="flex items-center gap-2 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-xs font-bold transition-all shadow-sm"
                                    >
                                        <Save className="w-3 h-3" /> Save Settings
                                    </button>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Min Budget ($)</label>
                                        <input
                                            type="number"
                                            value={selectedCategory.minBudget || 50}
                                            onChange={(e) => setSelectedCategory({ ...selectedCategory, minBudget: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-2 border rounded-xl font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Default Max ($)</label>
                                        <input
                                            type="number"
                                            value={selectedCategory.defaultBudget || 500}
                                            onChange={(e) => setSelectedCategory({ ...selectedCategory, defaultBudget: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-2 border rounded-xl font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Absolute Max ($)</label>
                                        <input
                                            type="number"
                                            value={selectedCategory.maxBudget || 10000}
                                            onChange={(e) => setSelectedCategory({ ...selectedCategory, maxBudget: parseFloat(e.target.value) })}
                                            className="w-full px-4 py-2 border rounded-xl font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Questions Section */}
                            <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
                                <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                                    <h3 className="font-bold text-gray-900">
                                        Questions
                                    </h3>
                                    <span className="text-xs text-gray-500 font-medium">{questions.length} Questions</span>
                                </div>

                                {questions.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <HelpCircle className="w-8 h-8 text-gray-400" />
                                        </div>
                                        <p className="text-gray-600 font-medium">No questions configured for this category yet.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y relative">
                                        {questions.map((q, idx) => (
                                            <div key={q.id} className="p-4 flex gap-4 group hover:bg-gray-50 transition-colors">
                                                <div className="flex-shrink-0 text-gray-400 cursor-move py-1">
                                                    <GripVertical className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${q.questionType === 'TEXT' ? 'bg-blue-100 text-blue-700' :
                                                            q.questionType === 'SELECT' || q.questionType === 'MULTISELECT' ? 'bg-purple-100 text-purple-700' :
                                                                'bg-orange-100 text-orange-700'
                                                            }`}>
                                                            {q.questionType}
                                                        </span>
                                                        {q.isRequired && (
                                                            <span className="text-red-500 text-[10px] font-black uppercase tracking-widest ml-2">Required</span>
                                                        )}
                                                    </div>
                                                    <h4 className="font-semibold text-gray-900">{q.questionText}</h4>
                                                    {q.options && Array.isArray(q.options) && (
                                                        <div className="mt-2 flex flex-wrap gap-1">
                                                            {q.options.map((opt: string, i: number) => (
                                                                <span key={i} className="px-2 py-1 bg-gray-100 rounded text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                                                                    {opt}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => setEditingQuestion(q)}
                                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteQuestion(q.id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Edit/Add Modal */}
            {editingQuestion && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
                            <h2 className="text-xl font-bold text-gray-900">{editingQuestion.id ? 'Edit Question' : 'Add New Question'}</h2>
                            <button onClick={() => setEditingQuestion(null)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                                <X className="w-6 h-6 text-gray-400 hover:text-gray-900" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveQuestion} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider text-[10px]">Question Text</label>
                                <input
                                    type="text"
                                    value={editingQuestion.questionText || ''}
                                    onChange={(e) => setEditingQuestion({ ...editingQuestion, questionText: e.target.value })}
                                    required
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-none transition-all"
                                    placeholder="e.g. What is the approximate square footage?"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider text-[10px]">Type</label>
                                    <select
                                        value={editingQuestion.questionType || 'TEXT'}
                                        onChange={(e) => setEditingQuestion({ ...editingQuestion, questionType: e.target.value as any })}
                                        className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-none transition-all"
                                    >
                                        <option value="TEXT">Text Input</option>
                                        <option value="NUMBER">Number</option>
                                        <option value="BOOLEAN">Yes/No</option>
                                        <option value="SELECT">Single Choice</option>
                                        <option value="MULTISELECT">Multiple Choice</option>
                                    </select>
                                </div>
                                <div className="flex items-end h-full py-2">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={editingQuestion.isRequired ?? true}
                                            onChange={(e) => setEditingQuestion({ ...editingQuestion, isRequired: e.target.checked })}
                                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                        <span className="text-sm font-bold text-gray-600 uppercase tracking-wider text-[10px] group-hover:text-blue-600 transition-colors">Required Field</span>
                                    </label>
                                </div>
                            </div>

                            {(editingQuestion.questionType === 'SELECT' || editingQuestion.questionType === 'MULTISELECT') && (
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider text-[10px]">Options (One per line)</label>
                                    <textarea
                                        rows={4}
                                        value={editingQuestion.options ? (Array.isArray(editingQuestion.options) ? editingQuestion.options.join('\n') : '') : ''}
                                        onChange={(e) => {
                                            const opts = e.target.value.split('\n').filter(o => o.trim() !== '')
                                            setEditingQuestion({ ...editingQuestion, options: opts })
                                        }}
                                        required
                                        className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 font-medium text-sm outline-none transition-all"
                                        placeholder="Option 1&#10;Option 2&#10;Option 3"
                                    />
                                    <p className="text-[10px] text-gray-500 mt-2 font-medium italic">Type each option on a new line. These will be shown as radio buttons or checkboxes.</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider text-[10px]">Display Order</label>
                                <input
                                    type="number"
                                    value={editingQuestion.displayOrder || 0}
                                    onChange={(e) => setEditingQuestion({ ...editingQuestion, displayOrder: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 font-medium outline-none transition-all"
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setEditingQuestion(null)}
                                    className="flex-1 py-3 border border-gray-300 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Save Question
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {showPreview && selectedCategory && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b flex justify-between items-center bg-gray-50 rounded-t-3xl">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Form Preview</h2>
                                <p className="text-sm font-bold text-blue-600 uppercase tracking-widest mt-1">{selectedCategory.name}</p>
                            </div>
                            <button onClick={() => setShowPreview(false)} className="p-3 bg-white rounded-2xl shadow-sm text-gray-500 hover:text-gray-700 hover:shadow-md transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-10 space-y-8">
                            {questions.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-500 font-medium italic">No questions to preview yet.</p>
                                </div>
                            ) : (
                                questions.map((q, i) => (
                                    <div key={q.id} className="animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ animationDelay: `${i * 50}ms` }}>
                                        <h3 className="text-lg font-black text-gray-900 mb-4 flex gap-1">
                                            {q.questionText}
                                            {q.isRequired && <span className="text-red-500">*</span>}
                                        </h3>

                                        {q.questionType === 'TEXT' && (
                                            <input type="text" className="w-full px-6 py-4 border-2 border-gray-100 bg-gray-50 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-medium" placeholder="Type your answer here..." />
                                        )}

                                        {q.questionType === 'NUMBER' && (
                                            <input type="number" className="w-full px-6 py-4 border-2 border-gray-100 bg-gray-50 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-medium" placeholder="0" />
                                        )}

                                        {q.questionType === 'BOOLEAN' && (
                                            <div className="grid grid-cols-2 gap-4">
                                                {['Yes', 'No'].map(opt => (
                                                    <label key={opt} className="flex items-center gap-4 px-6 py-4 border-2 border-gray-100 bg-gray-50 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer font-bold text-gray-700">
                                                        <input type="radio" name={q.id} className="w-5 h-5 text-blue-600" />
                                                        {opt}
                                                    </label>
                                                ))}
                                            </div>
                                        )}

                                        {(q.questionType === 'SELECT' || q.questionType === 'MULTISELECT') && q.options && Array.isArray(q.options) && (
                                            <div className="grid gap-3">
                                                {q.options.map((opt: string) => (
                                                    <label key={opt} className="flex items-center gap-4 px-6 py-4 border-2 border-gray-100 bg-gray-50 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer font-bold text-gray-700">
                                                        <input
                                                            type={q.questionType === 'SELECT' ? 'radio' : 'checkbox'}
                                                            name={q.id}
                                                            className="w-5 h-5 text-blue-600 rounded-md"
                                                        />
                                                        {opt}
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="p-10 border-t bg-gray-50 rounded-b-3xl">
                            <button className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-200">
                                Next Step
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
