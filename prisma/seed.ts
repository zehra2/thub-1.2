import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

// ────────────────────────────────────────────────
// Categories
// ────────────────────────────────────────────────
const categories = [
  { name: 'Home Improvement', slug: 'home-improvement', description: 'Remodeling, repairs, and upgrades' },
  { name: 'Cleaning', slug: 'cleaning', description: 'House cleaning, deep clean, move-in/out' },
  { name: 'Plumbing', slug: 'plumbing', description: 'Leaks, installations, repairs' },
  { name: 'Electrical', slug: 'electrical', description: 'Wiring, lighting, outlets' },
  { name: 'Painting', slug: 'painting', description: 'Interior/exterior painting' },
  { name: 'Handyman', slug: 'handyman', description: 'General repairs, assembly, installations' },
  { name: 'Web Development', slug: 'web-development', description: 'Websites, apps, e-commerce' },
  { name: 'Construction', slug: 'construction', description: 'Building, renovation, structures' },
  { name: 'Landscaping', slug: 'landscaping', description: 'Lawn care, gardening, design' },
  { name: 'Moving & Delivery', slug: 'moving-delivery', description: 'Local moves, furniture delivery' },
  { name: 'Personal Training', slug: 'personal-training', description: 'Fitness coaching, workouts' },
  { name: 'Photography', slug: 'photography', description: 'Events, portraits, real estate' },
]

// ────────────────────────────────────────────────
// Services (example prices)
// ────────────────────────────────────────────────
const services = [
  // Handyman
  { categorySlug: 'handyman', name: 'Furniture Assembly', basePriceMin: 50, basePriceMax: 150 },
  { categorySlug: 'handyman', name: 'TV Mounting', basePriceMin: 50, basePriceMax: 120 },
  { categorySlug: 'handyman', name: 'Minor Repairs', basePriceMin: 40, basePriceMax: 100 },
  { categorySlug: 'handyman', name: 'Shelf Installation', basePriceMin: 40, basePriceMax: 80 },
  // Web Development
  { categorySlug: 'web-development', name: 'Website Design', basePriceMin: 500, basePriceMax: 5000 },
  { categorySlug: 'web-development', name: 'E-commerce Store', basePriceMin: 1000, basePriceMax: 10000 },
  { categorySlug: 'web-development', name: 'Landing Page', basePriceMin: 200, basePriceMax: 1000 },
  { categorySlug: 'web-development', name: 'Web Maintenance', basePriceMin: 100, basePriceMax: 500 },
  // Construction
  { categorySlug: 'construction', name: 'General Contracting', basePriceMin: 1000, basePriceMax: 50000 },
  { categorySlug: 'construction', name: 'Renovations', basePriceMin: 2000, basePriceMax: 30000 },
  { categorySlug: 'construction', name: 'Additions', basePriceMin: 5000, basePriceMax: 100000 },
  // ... add more if needed
]

// ────────────────────────────────────────────────
// Qualification Questions (per category)
// ────────────────────────────────────────────────
const questions = [
  // Handyman
  { categorySlug: 'handyman', questionText: 'How many years of handyman experience do you have?', questionType: 'NUMBER', required: true, order: 1 },
  { categorySlug: 'handyman', questionText: 'Do you have your own tools?', questionType: 'BOOLEAN', required: true, order: 2 },
  { categorySlug: 'handyman', questionText: 'What handyman services do you offer?', questionType: 'MULTISELECT', options: ['Furniture assembly', 'TV mounting', 'Picture hanging', 'Minor repairs', 'Shelf installation', 'Door installation'], required: true, order: 3 },
  { categorySlug: 'handyman', questionText: 'Are you available on weekends?', questionType: 'BOOLEAN', required: false, order: 4 },

  // Web Development
  { categorySlug: 'web-development', questionText: 'How many years of web development experience?', questionType: 'NUMBER', required: true, order: 1 },
  { categorySlug: 'web-development', questionText: 'What technologies do you specialize in?', questionType: 'MULTISELECT', options: ['React', 'Next.js', 'Node.js', 'WordPress', 'Shopify', 'PHP', 'Python', 'Vue.js'], required: true, order: 2 },
  { categorySlug: 'web-development', questionText: 'Do you provide ongoing maintenance?', questionType: 'BOOLEAN', required: true, order: 3 },
  { categorySlug: 'web-development', questionText: 'Portfolio URL (optional)', questionType: 'TEXT', required: false, order: 4 },

  // Construction
  { categorySlug: 'construction', questionText: 'How many years in construction?', questionType: 'NUMBER', required: true, order: 1 },
  { categorySlug: 'construction', questionText: 'Are you a licensed contractor?', questionType: 'BOOLEAN', required: true, order: 2 },
  { categorySlug: 'construction', questionText: 'Do you have liability insurance?', questionType: 'BOOLEAN', required: true, order: 3 },
  { categorySlug: 'construction', questionText: 'What project types do you handle?', questionType: 'MULTISELECT', options: ['Residential', 'Commercial', 'Industrial', 'Renovations', 'New Construction'], required: true, order: 4 },

  // Cleaning
  { categorySlug: 'cleaning', questionText: 'How many years have you been cleaning professionally?', questionType: 'NUMBER', required: true, order: 1 },
  { categorySlug: 'cleaning', questionText: 'Do you bring your own cleaning supplies?', questionType: 'BOOLEAN', required: true, order: 2 },
  { categorySlug: 'cleaning', questionText: 'What cleaning services do you offer?', questionType: 'MULTISELECT', options: ['Regular cleaning', 'Deep cleaning', 'Move-in/out', 'Post-construction', 'Office cleaning'], required: true, order: 3 },

  // Plumbing
  { categorySlug: 'plumbing', questionText: 'Are you a licensed plumber?', questionType: 'BOOLEAN', required: true, order: 1 },
  { categorySlug: 'plumbing', questionText: 'Years of plumbing experience?', questionType: 'NUMBER', required: true, order: 2 },
  { categorySlug: 'plumbing', questionText: 'Do you offer emergency services?', questionType: 'BOOLEAN', required: false, order: 3 },

  // Electrical
  { categorySlug: 'electrical', questionText: 'Are you a licensed electrician?', questionType: 'BOOLEAN', required: true, order: 1 },
  { categorySlug: 'electrical', questionText: 'What is your license type?', questionType: 'SELECT', options: ['Journeyman', 'Master Electrician', 'Contractor'], required: true, order: 2 },
  { categorySlug: 'electrical', questionText: 'Years of experience?', questionType: 'NUMBER', required: true, order: 3 },

  // Painting
  { categorySlug: 'painting', questionText: 'Years of painting experience?', questionType: 'NUMBER', required: true, order: 1 },
  { categorySlug: 'painting', questionText: 'Do you offer color consultation?', questionType: 'BOOLEAN', required: false, order: 2 },
  { categorySlug: 'painting', questionText: 'What types of painting do you do?', questionType: 'MULTISELECT', options: ['Interior walls', 'Exterior', 'Cabinets', 'Trim', 'Commercial'], required: true, order: 3 },
]

// ────────────────────────────────────────────────
// US Cities for Dummy Location Data
// ────────────────────────────────────────────────
const usLocations = [
  { city: 'New York', state: 'NY', zipCode: '10001', latitude: 40.7128, longitude: -74.0060 },
  { city: 'Los Angeles', state: 'CA', zipCode: '90001', latitude: 34.0522, longitude: -118.2437 },
  { city: 'Chicago', state: 'IL', zipCode: '60601', latitude: 41.8781, longitude: -87.6298 },
  { city: 'Houston', state: 'TX', zipCode: '77001', latitude: 29.7604, longitude: -95.3698 },
  { city: 'Phoenix', state: 'AZ', zipCode: '85001', latitude: 33.4484, longitude: -112.0740 },
]

// ────────────────────────────────────────────────
// Dummy Providers (completed onboarding)
// ────────────────────────────────────────────────
const dummyProviders = [
  {
    email: 'handyman@gmail.com',
    name: 'Ali Handyman',
    businessName: "Ali's Handyman Services",
    headline: 'Professional handyman with 10+ years experience',
    bio: 'I am a skilled handyman offering a wide range of services including furniture assembly, TV mounting, minor repairs, and more. Quality work guaranteed!',
    categories: ['handyman', 'home-improvement'],
    tier: 'TIER_2_PROFESSIONAL',
    location: usLocations[0], // New York
    serviceAreas: { cities: ['New York', 'Brooklyn', 'Queens'], zips: ['10001', '10002', '10003', '11201', '11211'] }
  },
  {
    email: 'webdev@gmail.com',
    name: 'Sara Developer',
    businessName: "Sara's Web Solutions",
    headline: 'Full-stack developer specializing in React & Next.js',
    bio: 'Experienced web developer with expertise in modern technologies. I build beautiful, responsive, and high-performance websites and web applications.',
    categories: ['web-development'],
    tier: 'TIER_1_PREMIUM',
    location: usLocations[1], // Los Angeles
    serviceAreas: { cities: ['Los Angeles', 'Santa Monica', 'Beverly Hills'], zips: ['90001', '90210', '90401'] }
  },
  {
    email: 'construction@gmail.com',
    name: 'Ahmed Construction',
    businessName: 'Ahmed Construction Co.',
    headline: 'Licensed contractor for all your building needs',
    bio: 'Family-owned construction company with over 20 years of experience. We handle residential and commercial projects of all sizes. Fully licensed and insured.',
    categories: ['construction', 'home-improvement'],
    tier: 'TIER_2_PROFESSIONAL',
    location: usLocations[2], // Chicago
    serviceAreas: { cities: ['Chicago', 'Evanston', 'Oak Park'], zips: ['60601', '60602', '60603', '60201'] }
  },
  {
    email: 'cleaner@gmail.com',
    name: 'Maria Cleaner',
    businessName: 'Sparkle Clean Services',
    headline: 'Professional cleaning with attention to detail',
    bio: 'I provide thorough and reliable cleaning services for homes and offices. Eco-friendly products available upon request.',
    categories: ['cleaning'],
    tier: 'TIER_3_STANDARD',
    location: usLocations[3], // Houston
    serviceAreas: { cities: ['Houston', 'Sugar Land', 'Katy'], zips: ['77001', '77002', '77478', '77449'] }
  },
]

async function main() {
  console.log('🌱 Starting database seed...')

  // ────────────────────────────────────────────────
  // Clear existing data (safe for development)
  // ────────────────────────────────────────────────
  console.log('🗑️ Clearing existing data...')
  await prisma.$transaction([
    prisma.message.deleteMany(),
    prisma.threadParticipant.deleteMany(),
    prisma.thread.deleteMany(),
    prisma.media.deleteMany(),
    prisma.review.deleteMany(),
    prisma.transaction.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.quote.deleteMany(),
    prisma.leadMatch.deleteMany(),
    prisma.serviceRequest.deleteMany(),
    prisma.providerAnswer.deleteMany(),
    prisma.providerCategory.deleteMany(),
    prisma.providerService.deleteMany(),
    prisma.provider.deleteMany(),
    prisma.question.deleteMany(),
    prisma.service.deleteMany(),
    prisma.category.deleteMany(),
    prisma.user.deleteMany(),
    prisma.appSetting.deleteMany(),
  ]).catch(() => {})

  // ────────────────────────────────────────────────
  // Categories
  // ────────────────────────────────────────────────
  console.log('\n📁 Seeding categories...')
  const categoryMap = new Map<string, any>()
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i]
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconUrl: `/icons/${cat.slug}.svg`,
        displayOrder: i,
        isActive: true,
      },
    })
    categoryMap.set(cat.slug, created)
    console.log(` ✓ ${cat.name}`)
  }

  // ────────────────────────────────────────────────
  // Services
  // ────────────────────────────────────────────────
  console.log('\n🔧 Seeding services...')
  for (const serv of services) {
    const category = categoryMap.get(serv.categorySlug)
    if (category) {
      const serviceSlug = serv.name.toLowerCase().replace(/ /g, '-')
      await prisma.service.upsert({
        where: { slug: serviceSlug },
        update: {},
        create: {
          name: serv.name,
          slug: serviceSlug,
          categoryId: category.id,
          description: `Professional ${serv.name.toLowerCase()} services`,
          basePriceMin: serv.basePriceMin,
          basePriceMax: serv.basePriceMax,
          isActive: true,
        },
      })
      console.log(` ✓ ${serv.name}`)
    }
  }

  // ────────────────────────────────────────────────
  // Questions
  // ────────────────────────────────────────────────
  console.log('\n❓ Seeding qualification questions...')
  for (const q of questions) {
    const category = categoryMap.get(q.categorySlug)
    if (category) {
      await prisma.question.upsert({
        where: {
          categoryId_displayOrder: {
            categoryId: category.id,
            displayOrder: q.order,
          },
        },
        update: {},
        create: {
          categoryId: category.id,
          questionText: q.questionText,
          questionType: q.questionType,
          options: q.options ? q.options : null,
          isRequired: q.required,
          displayOrder: q.order,
        },
      })
      console.log(` ✓ ${q.questionText.substring(0, 40)}...`)
    }
  }

  // ────────────────────────────────────────────────
  // Dummy Customer
  // ────────────────────────────────────────────────
  console.log('\n👤 Creating dummy customer...')
  const customerPassword = await hashPassword('User123!')
  const customerLocation = usLocations[0] // New York
  const customer = await prisma.user.create({
    data: {
      email: 'user@gmail.com',
      passwordHash: customerPassword,
      firstName: 'Test',
      lastName: 'Customer',
      userType: 'customer',
      roles: ['USER'],
      city: customerLocation.city,
      state: customerLocation.state,
      zipCode: customerLocation.zipCode,
      country: 'USA',
      latitude: customerLocation.latitude,
      longitude: customerLocation.longitude,
    },
  })
  console.log(` ✓ ${customer.email} (${customerLocation.city}, ${customerLocation.state})`)

  // ────────────────────────────────────────────────
  // Super Admin
  // ────────────────────────────────────────────────
  console.log('\n👑 Creating/Updating Super Admin...')
  const adminPassword = await hashPassword('Admin123!')
  await prisma.user.upsert({
    where: { email: 'admin@vbay.com' },
    update: {
      passwordHash: adminPassword,
      firstName: 'Vbay',
      lastName: 'Admin',
      roles: ['ADMIN'],
    },
    create: {
      email: 'admin@vbay.com',
      passwordHash: adminPassword,
      firstName: 'Vbay',
      lastName: 'Admin',
      userType: 'admin',
      roles: ['ADMIN'],
    },
  })
  console.log(' ✓ admin@vbay.com / Admin123!')

  // ────────────────────────────────────────────────
  // Dummy Providers
  // ────────────────────────────────────────────────
  console.log('\n👷 Creating dummy providers...')
  const providerPassword = await hashPassword('Provider123!')
  for (const p of dummyProviders) {
    const user = await prisma.user.create({
      data: {
        email: p.email,
        passwordHash: providerPassword,
        firstName: p.name.split(' ')[0],
        lastName: p.name.split(' ')[1] || 'Pro',
        userType: 'provider',
        roles: ['PROVIDER'],
        city: p.location.city,
        state: p.location.state,
        zipCode: p.location.zipCode,
        country: 'USA',
        latitude: p.location.latitude,
        longitude: p.location.longitude,
      },
    })

    const provider = await prisma.provider.create({
      data: {
        userId: user.id,
        businessName: p.businessName,
        headline: p.headline,
        bio: p.bio,
        serviceRadiusMiles: 50,
        serviceAreas: p.serviceAreas,
        latitude: p.location.latitude,
        longitude: p.location.longitude,
        tier: p.tier,
        status: 'active',
        verificationStatus: 'verified',
        onboardingStep: 4,
        onboardingCompleted: true,
        avgRating: 4.5 + Math.random() * 0.5,
        totalReviews: Math.floor(Math.random() * 50) + 10,
        totalJobsCompleted: Math.floor(Math.random() * 100) + 20,
      },
    })

    // Add categories
    for (const slug of p.categories) {
      const cat = categoryMap.get(slug)
      if (cat) {
        await prisma.providerCategory.create({
          data: { providerId: provider.id, categoryId: cat.id },
        })
      }
    }

    // Add sample answers
    const providerCatIds = p.categories.map((s: string) => categoryMap.get(s)?.id).filter(Boolean)
    const providerQuestions = await prisma.question.findMany({
      where: { categoryId: { in: providerCatIds } },
    })

    for (const q of providerQuestions) {
      let answerValue: any = 'Sample answer'

      if (q.questionType === 'NUMBER') {
        answerValue = 5 + Math.floor(Math.random() * 10)
      } else if (q.questionType === 'BOOLEAN') {
        answerValue = true
      } else if (q.questionType === 'SELECT') {
        const opts = Array.isArray(q.options) ? q.options : (q.options ? JSON.parse(q.options) : [])
        answerValue = opts[0] || 'N/A'
      } else if (q.questionType === 'MULTISELECT') {
        const opts = Array.isArray(q.options) ? q.options : (q.options ? JSON.parse(q.options) : [])
        answerValue = opts.slice(0, Math.min(3, opts.length))
      }

      await prisma.providerAnswer.create({
        data: {
          providerId: provider.id,
          questionId: q.id,
          answerValue: JSON.stringify(answerValue),
        },
      })
    }

    console.log(` ✓ ${p.email} (${p.businessName}) - ${p.location.city}`)
  }

  // ────────────────────────────────────────────────
  // App Settings
  // ────────────────────────────────────────────────
  console.log('\n⚙️ Creating app settings...')
  await prisma.appSetting.upsert({
    where: { key: 'mediaStorageProvider' },
    update: {},
    create: {
      key: 'mediaStorageProvider',
      value: 'cloudinary',
      label: 'Media Storage Provider',
    },
  })
  console.log(' ✓ mediaStorageProvider = cloudinary')

  console.log('\n✅ Seed completed successfully!')
  console.log('\n📋 Dummy Accounts:')
  console.log('Admin:      admin@vbay.com / Admin123!')
  console.log('Customer:   user@gmail.com / User123!')
  console.log('Providers:')
  dummyProviders.forEach(p => {
    console.log(` - ${p.email} / Provider123! (${p.businessName} - ${p.location.city})`)
  })
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
