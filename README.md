# Pickup Sports Platform

A production-ready, premium multi-host pickup sports platform built with Next.js, TypeScript, Tailwind CSS, and MongoDB.

## 🎯 Overview

Pickup is a modern platform where sports enthusiasts can discover, join, and organize pickup games. Hosts can create and manage sessions, players can register and pay, and the platform handles all the logistics seamlessly.

### Key Features

- **Multi-Host Architecture**: Multiple organizers can create and manage their own pickup sessions
- **Player Discovery**: Browse pickups by sport, location, venue, time, and price
- **Smart Registration**: Automatic confirmed/waiting list management
- **Payment Tracking**: Built-in fee calculation and payment status tracking
- **Host Management**: Full dashboard for managing pickups, players, and venues
- **Premium UI**: SaaS-quality design with excellent mobile experience
- **Real-time Stats**: Live player counts and availability

## 🏗️ Architecture

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Backend**: Next.js API Routes, Server Actions
- **Database**: MongoDB Atlas + Mongoose ODM
- **Icons**: Lucide React
- **Deployment**: Vercel + MongoDB Atlas

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Environment variables configured

### Installation

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local and add your MONGODB_URI

# Run development server
npm run dev

# Seed database with sample data
npm run seed
```

### Environment Variables

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/pickup
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📊 Routes & Pages

### Public Pages
- `/` - Home/Discovery page
- `/pickups` - All pickups listing
- `/pickups/[id]` - Pickup detail with registration
- `/hosts` - All hosts listing
- `/venues` - All venues listing

### Host Management
- `/host/dashboard` - Host dashboard
- `/host/pickups` - Host's pickups
- `/host/pickups/new` - Create new pickup
- `/host/venues` - Manage venues
- `/host/profile` - Host profile settings

## 📊 Data Models

### User
- `name`: Full name
- `email`: Email (unique)
- `passwordHash`: Hashed password
- `role`: "admin" | "host" | "player"

### HostProfile
- `userId`: Reference to User
- `displayName`: Public display name
- `avatar`: Profile image
- `bio`: Biography
- `sportTypes`: Sports they host
- `areas`: Service areas
- `isVerified`: Verification status

### Pickup (Session)
- `title`: Game title
- `hostId`: Reference to HostProfile
- `sportType`: Type of sport
- `venueId`: Reference to Venue
- `date`: Game date
- `startTime`, `endTime`: Game times
- `maxPlayers`, `minPlayers`: Capacity
- `courtFee`, `extraFee`: Pricing
- `status`: "open" | "full" | "closed" | "completed" | "cancelled"
- `notes`: Game instructions

### Registration
- `pickupId`: Reference to Pickup
- `playerName`: Player name
- `playerPhone`: Phone number
- `status`: "confirmed" | "waiting" | "cancelled" | "attended" | "absent"
- `paymentStatus`: "unpaid" | "paid" | "waived"
- `amountDue`: Fee amount

### Venue
- `name`: Venue name
- `address`: Full address
- `area`: Area/district
- `sportTypes`: Available sports
- `defaultPrice`: Default fee
- `amenities`: List of amenities

## 🔌 API Endpoints

### Pickups
- `GET /api/sessions` - List pickups (with filters)
- `POST /api/sessions` - Create pickup
- `GET /api/sessions/[id]` - Get pickup details
- `PATCH /api/sessions/[id]` - Update pickup
- `DELETE /api/sessions/[id]` - Cancel pickup

### Registrations
- `POST /api/registrations` - Register for pickup
- `PATCH /api/registrations/[id]` - Update registration
- `DELETE /api/registrations/[id]` - Cancel registration

### Hosts
- `GET /api/hosts` - List hosts
- `POST /api/hosts` - Create host profile
- `GET /api/hosts/[id]` - Get host details
- `PATCH /api/hosts/[id]` - Update host

### Venues
- `GET /api/venues` - List venues
- `POST /api/venues` - Create venue
- `GET /api/venues/[id]` - Get venue
- `PATCH /api/venues/[id]` - Update venue
- `DELETE /api/venues/[id]` - Delete venue

### Follows
- `POST /api/follows` - Follow host
- `DELETE /api/follows` - Unfollow host

## 🎨 Design System

### Color Palette
- **Ink**: `rgb(17, 20, 18)` - Primary text
- **Mint**: `rgb(21, 149, 111)` - Accent/CTAs
- **Coral**: `rgb(228, 95, 85)` - Warnings
- **Muted**: `rgb(102, 113, 108)` - Secondary text
- **Paper**: `rgb(247, 250, 246)` - Backgrounds

### Key Classes
- `.surface-card` - Card layouts
- `.btn-primary` - Primary buttons
- `.btn-secondary` - Secondary buttons
- `.field` - Form inputs
- `.badge` - Status badges
- `.grid-cards` - Responsive grid

## 📱 Mobile Optimizations

- Mobile-first responsive design
- Touch-friendly buttons (44px+)
- Sticky bottom CTA bar
- Full-width forms
- Hamburger navigation menu
- Safe area support

## 🧪 Business Logic

### Registration Flow
1. Player submits name and phone
2. System checks if already registered (by phone + pickup)
3. If confirmed slots < max → confirmed status
4. Else if waiting list enabled → waiting status
5. Calculate fee: (courtFee + extraFee) / confirmed count
6. Round up to nearest 1000 VND

### Waiting List
- First waiting player auto-promoted when confirmed cancels
- Fees recalculated for all confirmed players
- No notification (would need email service)

### Status Management
- **open**: Accepting registrations
- **full**: Max players reached
- **closed**: Registration deadline passed
- **completed**: Game finished
- **cancelled**: Game cancelled

## 🚢 Deployment

### Vercel

```bash
git push origin main
# Vercel auto-deploys from main branch
```

Set environment variables in Vercel dashboard:
- `MONGODB_URI` - MongoDB Atlas connection string
- `NEXT_PUBLIC_APP_URL` - Production URL

## 🛠️ Development Tips

### Adding a New Feature
1. Update types in `types/domain.ts`
2. Create/update Mongoose model in `models/`
3. Add API route in `app/api/`
4. Create components in `components/`
5. Build pages in `app/`
6. Update business logic in `lib/business.ts`

### Styling
- Use CSS variables from `globals.css`
- Apply Tailwind + custom classes
- Mobile-first approach
- Test at 375px, 768px, 1920px widths

### Database Indexing
- Already indexed on frequently queried fields
- Add new indexes for filters/sorts
- Check MongoDB Atlas for slow queries

## 📈 Performance

- Server-side rendering for public pages
- API pagination support
- Lean/select for MongoDB queries
- No unnecessary client-side state
- Optimized images

## ✅ Testing Checklist

- [ ] Register player (confirmed & waiting)
- [ ] Cancel and promote waiting player
- [ ] Fee calculation with different counts
- [ ] Filter pickups by sport/date/area
- [ ] Create pickup as host
- [ ] Mobile responsive (375px)
- [ ] Desktop experience (1920px)
- [ ] Form validation

## 🎯 Future Features

- User authentication (NextAuth.js)
- Email notifications
- Payment processing (Stripe)
- Recurring pickups
- In-app messaging
- Host ratings
- Advanced analytics
- Map view of pickups
- Pickup favorites

## 📞 Support

For issues or questions, open a GitHub issue.

---

**Built with ❤️ for the pickup sports community**

