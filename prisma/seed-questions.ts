const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const categories = [
    {
        name: 'Software/Web Development',
        slug: 'software-web-development',
        questions: [
            { text: 'Language', type: 'MULTISELECT', options: ['Python', 'JavaScript/TypeScript', 'PHP', 'Java', 'C#', 'Ruby', 'Go', 'Other'] },
            { text: 'Platform', type: 'MULTISELECT', options: ['Web', 'Mobile iOS', 'Mobile Android', 'Desktop', 'Cross-platform'] },
            { text: 'Project Type', type: 'MULTISELECT', options: ['E-commerce', 'Custom web app', 'Mobile app', 'API/Backend', 'Frontend only', 'Full-stack', 'WordPress', 'Game'] },
            { text: 'Application Type', type: 'SELECT', options: ['Social', 'Business', 'E-commerce', 'Utility', 'Portfolio'] }
        ]
    },
    {
        name: 'Construction',
        slug: 'construction',
        questions: [
            { text: 'Project Type', type: 'SELECT', options: ['New construction', 'Renovation', 'Addition', 'Repair', 'Demolition'] },
            { text: 'Scope', type: 'MULTISELECT', options: ['Residential', 'Commercial', 'Kitchen', 'Bathroom', 'Full home', 'Outdoor'] },
            { text: 'Size (Approximate square footage)', type: 'NUMBER' },
            { text: 'Materials Preference', type: 'MULTISELECT', options: ['Eco-friendly', 'Budget', 'Premium'] }
        ]
    },
    {
        name: 'Handyman',
        slug: 'handyman',
        questions: [
            { text: 'Task Type', type: 'MULTISELECT', options: ['Furniture assembly', 'TV mounting', 'Painting', 'Minor plumbing', 'Minor electrical', 'Shelf installation', 'Door/window repair'] },
            { text: 'Urgency', type: 'SELECT', options: ['Same day', 'Within 1 week', 'Flexible'] },
            { text: 'Location in Home', type: 'MULTISELECT', options: ['Indoor', 'Outdoor', 'Kitchen', 'Bathroom', 'Garage'] }
        ]
    },
    {
        name: 'Photographer',
        slug: 'photographer',
        questions: [
            { text: 'Event/Type', type: 'SELECT', options: ['Wedding', 'Portrait/Family', 'Event', 'Product/Commercial', 'Real estate', 'Headshots'] },
            { text: 'Style', type: 'MULTISELECT', options: ['Traditional', 'Candid', 'Artistic', 'Drone', 'Black & white'] },
            { text: 'Duration', type: 'SELECT', options: ['Half day', 'Full day', 'Multi-day'] },
            { text: 'Editing', type: 'MULTISELECT', options: ['Basic', 'Advanced retouching', 'Album'] }
        ]
    },
    {
        name: 'Videographer',
        slug: 'videographer',
        questions: [
            { text: 'Video Type', type: 'SELECT', options: ['Wedding', 'Event', 'Commercial/Product', 'Real estate tour', 'Music video', 'Drone'] },
            { text: 'Length', type: 'SELECT', options: ['Short (1-5 min)', 'Medium (5-15 min)', 'Long (15+ min)'] },
            { text: 'Style', type: 'MULTISELECT', options: ['Cinematic', 'Documentary', 'Vlog', 'Animation/effects'] },
            { text: 'Deliverables', type: 'MULTISELECT', options: ['Raw footage', 'Edited video', 'Highlights', '4K'] }
        ]
    },
    {
        name: 'Cleaning',
        slug: 'cleaning',
        questions: [
            { text: 'Cleaning Type', type: 'MULTISELECT', options: ['Standard', 'Deep clean', 'Move-in/out', 'Post-construction', 'Windows', 'Carpet'] },
            { text: 'Frequency', type: 'SELECT', options: ['One-time', 'Weekly', 'Bi-weekly', 'Monthly'] },
            { text: 'Home Size (sqft)', type: 'NUMBER' },
            { text: 'Special Needs', type: 'MULTISELECT', options: ['Pets', 'Allergies', 'Eco-friendly products'] }
        ]
    },
    {
        name: 'Plumbing',
        slug: 'plumbing',
        questions: [
            { text: 'Issue Type', type: 'MULTISELECT', options: ['Leak repair', 'Drain cleaning', 'Fixture install', 'Water heater', 'Pipe replacement'] },
            { text: 'Urgency', type: 'SELECT', options: ['Emergency', 'Same day', 'Scheduled'] },
            { text: 'Location', type: 'MULTISELECT', options: ['Kitchen', 'Bathroom', 'Outdoor', 'Whole house'] }
        ]
    },
    {
        name: 'Painting',
        slug: 'painting',
        questions: [
            { text: 'Painting Type', type: 'SELECT', options: ['Interior', 'Exterior', 'Both'] },
            { text: 'Rooms/Areas', type: 'MULTISELECT', options: ['Single room', 'Whole house', 'Accent walls', 'Cabinets'] },
            { text: 'Size (sqft)', type: 'NUMBER' }
        ]
    },
    {
        name: 'Personal Trainer',
        slug: 'personal-trainer',
        questions: [
            { text: 'Goal', type: 'MULTISELECT', options: ['Weight loss', 'Muscle gain', 'General fitness', 'Sport-specific', 'Rehabilitation'] },
            { text: 'Training Type', type: 'SELECT', options: ['In-person', 'Virtual', 'Both'] },
            { text: 'Frequency', type: 'SELECT', options: ['1x/week', '2-3x/week', '4+ x/week'] },
            { text: 'Location Preference', type: 'SELECT', options: ['Home', 'Gym', 'Outdoor'] }
        ]
    },
    {
        name: 'Event Planner',
        slug: 'event-planner',
        questions: [
            { text: 'Event Type', type: 'SELECT', options: ['Wedding', 'Birthday', 'Corporate', 'Baby shower', 'Other'] },
            { text: 'Guest Count', type: 'NUMBER' },
            { text: 'Services Needed', type: 'MULTISELECT', options: ['Venue', 'Catering', 'Decor', 'Entertainment', 'Photography'] }
        ]
    }
]

const commonQuestions = [
    {
        text: 'Project Status',
        type: 'SELECT',
        options: [
            'Have an idea only (need help designing, prototyping, implementing)',
            'Have an idea and design ready (need help prototyping, implementation)',
            'Have a non-working prototype (need help with debugging, implementation)',
            'Have a working prototype (need help with implementation)'
        ]
    }
]

async function seed() {
    console.log('Starting seed...')

    for (const catData of categories) {
        // Create or update category
        const category = await prisma.category.upsert({
            where: { slug: catData.slug },
            update: { name: catData.name },
            create: {
                name: catData.name,
                slug: catData.slug,
                description: `Professional ${catData.name} services`,
                isActive: true
            }
        })

        console.log(`Seeding category: ${category.name}`)

        // Clear existing questions to avoid duplicates in displayOrder
        await prisma.question.deleteMany({ where: { categoryId: category.id } })

        // Add Common Question first
        let order = 0
        for (const cq of commonQuestions) {
            await prisma.question.create({
                data: {
                    categoryId: category.id,
                    questionText: cq.text,
                    questionType: cq.type,
                    options: JSON.stringify(cq.options),
                    isRequired: true,
                    displayOrder: order++
                }
            })
        }

        // Add Category specific questions
        for (const q of catData.questions) {
            await prisma.question.create({
                data: {
                    categoryId: category.id,
                    questionText: q.text,
                    questionType: q.type,
                    options: q.options ? JSON.stringify(q.options) : null,
                    isRequired: true,
                    displayOrder: order++
                }
            })
        }
    }

    console.log('Seed completed successfully!')
}

seed()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
