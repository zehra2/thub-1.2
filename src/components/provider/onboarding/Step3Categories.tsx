'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { FolderOpen, ChevronLeft, ChevronRight, Loader2, Check, Info } from 'lucide-react'

const categoriesSchema = z.object({
    categories: z.array(z.string()).min(1, 'Please select at least one category'),
})

type CategoriesFormData = z.infer<typeof categoriesSchema>

interface Category {
    id: string
    name: string
    slug: string
}

interface Props {
    allCategories: Category[]
    data: any
    onSave: (data: any) => Promise<void>
    onBack: () => void
    saving: boolean
}

export default function Step3Categories({ allCategories, data, onSave, onBack, saving }: Props) {
    const {
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CategoriesFormData>({
        resolver: zodResolver(categoriesSchema),
        defaultValues: {
            categories: data?.categories || [],
        },
    })

    const selectedCategories = watch('categories')

    const toggleCategory = (categoryId: string) => {
        const newSelected = selectedCategories.includes(categoryId)
            ? selectedCategories.filter((id) => id !== categoryId)
            : [...selectedCategories, categoryId]

        setValue('categories', newSelected, { shouldValidate: true })
    }

    const onSubmit = (formData: CategoriesFormData) => {
        onSave(formData)
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <FolderOpen className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">What services do you offer?</h2>
                </div>
                <p className="text-gray-600 ml-16">
                    Select all categories that match your expertise. You'll add specific services later.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar p-1">
                    {allCategories.map((cat) => {
                        const isSelected = selectedCategories.includes(cat.id)
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => toggleCategory(cat.id)}
                                disabled={saving}
                                className={`group relative p-6 rounded-2xl border-2 text-left transition-all transform active:scale-[0.98] ${isSelected
                                        ? 'border-blue-500 bg-blue-50 shadow-md ring-4 ring-blue-50 shadow-blue-100'
                                        : 'border-gray-100 bg-white hover:border-gray-300 hover:shadow-lg'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                <div className={`font-black text-lg mb-1 transition-colors ${isSelected ? 'text-blue-700' : 'text-gray-900 group-hover:text-blue-600'}`}>
                                    {cat.name}
                                </div>
                                <div className={`text-xs font-semibold uppercase tracking-wider ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}>
                                    {isSelected ? 'Selected' : 'Click to select'}
                                </div>

                                {isSelected && (
                                    <div className="absolute top-4 right-4 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-lg animate-in zoom-in-50 duration-200">
                                        <Check className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </button>
                        )
                    })}
                </div>

                {errors.categories && (
                    <div className="text-center p-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold animate-bounce">
                        {errors.categories.message}
                    </div>
                )}

                <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 flex gap-4 items-start">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Info className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-bold text-blue-900 text-sm mb-1">Pro Tip</h4>
                        <p className="text-xs text-blue-800 leading-relaxed font-medium">
                            Selecting multiple categories increases your visibility. After this step, you will be able to set specific rates for each service within these categories.
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-8 border-t">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex items-center gap-2 px-8 py-3 text-gray-600 hover:text-gray-900 font-bold transition-all hover:-translate-x-1"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={saving || selectedCategories.length === 0}
                        className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 transform active:scale-95"
                    >
                        {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                        Continue
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </form>
        </div>
    )
}
