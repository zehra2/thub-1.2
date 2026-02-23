const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    const categories = await prisma.category.findMany()

    const subCategoriesData = [
        {
            categorySlug: 'plumbing',
            subs: [
                { name: 'Pipe Repair', slug: 'pipe-repair', description: 'Fixing leaks, bursts, and damaged pipes.', imageUrl: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80' },
                { name: 'Drain Cleaning', slug: 'drain-cleaning', description: 'Unclogging sinks, toilets, and main lines.', imageUrl: 'https://images.unsplash.com/photo-1504148455328-c9969787e9c5?auto=format&fit=crop&w=800&q=80' },
                { name: 'Water Heater Install', slug: 'water-heater-install', description: 'Professional installation of tank and tankless heaters.', imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80' }
            ]
        },
        {
            categorySlug: 'cleaning',
            subs: [
                { name: 'House Cleaning', slug: 'house-cleaning-detail', description: 'Standard residential cleaning and dusting.', imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6954?auto=format&fit=crop&w=800&q=80' },
                { name: 'Deep Cleaning', slug: 'deep-cleaning', description: 'Intensive cleaning for move-ins or seasonal refreshes.', imageUrl: 'https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=800&q=80' },
                { name: 'Office Cleaning', slug: 'office-cleaning', description: 'Janitorial services for commercial spaces.', imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' }
            ]
        },
        {
            categorySlug: 'home-improvement',
            subs: [
                { name: 'Deck Building', slug: 'deck-building', description: 'Custom outdoor living spaces and patios.', imageUrl: 'https://images.unsplash.com/photo-1590059333333-e7de0044005b?auto=format&fit=crop&w=800&q=80' },
                { name: 'Kitchen Remodel', slug: 'kitchen-remodel', description: 'Modern upgrades for your culinary heart.', imageUrl: 'https://images.unsplash.com/photo-1556911220-e15224bbdb3f?auto=format&fit=crop&w=800&q=80' },
                { name: 'Roofing', slug: 'roofing', description: 'Leak repairs and full roof replacements.', imageUrl: 'https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=800&q=80' }
            ]
        }
    ]

    for (const item of subCategoriesData) {
        const category = categories.find(c => c.slug === item.categorySlug)
        if (category) {
            for (const sub of item.subs) {
                await prisma.subCategory.upsert({
                    where: { slug: sub.slug },
                    update: {
                        ...sub,
                        categoryId: category.id
                    },
                    create: {
                        ...sub,
                        categoryId: category.id
                    }
                })
            }
        }
    }

    console.log('Subcategories seeded successfully!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
