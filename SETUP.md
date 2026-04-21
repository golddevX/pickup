# Pickup Platform - Setup Guide

A complete guide to getting the Pickup platform up and running.

## Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher
- **MongoDB Atlas** account (free tier available)
- **Git** for version control

## Step 1: Clone and Install

```bash
# Navigate to project directory
cd pickup

# Install dependencies
npm install
```

## Step 2: MongoDB Atlas Setup

1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or sign in
3. Create a new project called "pickup"
4. Create a cluster:
   - Choose "M0 Sandbox" (free tier)
   - Select your preferred region
   - Wait for cluster to deploy (5-10 minutes)
5. Create a database user:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Create username and password
   - Choose "Built-in Role: Read and write to any database"
   - Add user
6. Whitelist IP:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (or your IP)
7. Get connection string:
   - Click "Connect" on your cluster
   - Choose "Drivers"
   - Select Node.js and version 4.x
   - Copy the connection string

## Step 3: Environment Configuration

```bash
# Copy template
cp .env.example .env.local

# Edit .env.local with your values
nano .env.local  # or open in your editor
```

**Content of .env.local:**

```env
# MongoDB connection string from step 2
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pickup

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Replace:
- `username` - Your MongoDB Atlas database user
- `password` - Your MongoDB Atlas database password
- `cluster` - Your cluster name (e.g., cluster0)

## Step 4: Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.

## Step 5: Seed Demo Data (Optional)

```bash
npm run seed
```

This creates:
- Sample venues
- Sample hosts
- Sample pickups
- Sample registrations

## Project Structure

```
pickup/
├── app/                    # Next.js pages and API routes
├── components/             # React components
├── models/                 # Mongoose schemas
├── lib/                    # Utilities and business logic
├── types/                  # TypeScript definitions
├── public/                 # Static files
├── scripts/                # Seed and utility scripts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── .env.example
└── README.md
```

## Key Pages

### Public Pages (No Auth Required)
- `/` - Home with featured pickups
- `/pickups` - Browse all pickups
- `/pickups/[id]` - Pickup detail and registration
- `/hosts` - Browse all hosts
- `/venues` - Browse all venues

### Host Pages (Auth Required)
- `/host/dashboard` - Main dashboard
- `/host/pickups` - Your pickups
- `/host/pickups/new` - Create new pickup
- `/host/venues` - Manage venues
- `/host/profile` - Edit your profile

## API Endpoints

All endpoints are REST and return JSON.

### Pickups
```
GET    /api/sessions              # List pickups
POST   /api/sessions              # Create pickup
GET    /api/sessions/[id]         # Get pickup detail
PATCH  /api/sessions/[id]         # Update pickup
DELETE /api/sessions/[id]         # Cancel pickup
```

### Registrations
```
POST   /api/registrations         # Register for pickup
PATCH  /api/registrations/[id]    # Update registration
DELETE /api/registrations/[id]    # Cancel registration
```

### Hosts
```
GET    /api/hosts                 # List hosts
POST   /api/hosts                 # Create host profile
GET    /api/hosts/[id]            # Get host detail
PATCH  /api/hosts/[id]            # Update host
```

### Venues
```
GET    /api/venues                # List venues
POST   /api/venues                # Create venue
GET    /api/venues/[id]           # Get venue
PATCH  /api/venues/[id]           # Update venue
DELETE /api/venues/[id]           # Delete venue
```

### Follows
```
POST   /api/follows               # Follow host
DELETE /api/follows               # Unfollow host
```

## Database Schema

### Collections

**Users**
```javascript
{
  name: String,
  email: String (unique),
  passwordHash: String,
  role: "admin" | "host" | "player",
  createdAt: Date,
  updatedAt: Date
}
```

**HostProfiles**
```javascript
{
  userId: ObjectId,
  displayName: String,
  avatar: String,
  bio: String,
  sportTypes: [String],
  areas: [String],
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Sessions** (Pickups)
```javascript
{
  title: String,
  hostId: ObjectId,
  sportType: String,
  venueId: ObjectId,
  venueSnapshot: { name, address },
  date: Date,
  startTime: String,
  endTime: String,
  maxPlayers: Number,
  minPlayers: Number,
  courtFee: Number,
  extraFee: Number,
  status: "open" | "full" | "closed" | "completed" | "cancelled",
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Registrations**
```javascript
{
  pickupId: ObjectId,
  playerName: String,
  playerPhone: String,
  status: "confirmed" | "waiting" | "cancelled",
  paymentStatus: "unpaid" | "paid" | "waived",
  amountDue: Number,
  joinedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Venues**
```javascript
{
  name: String,
  address: String,
  area: String,
  sportTypes: [String],
  defaultPrice: Number,
  amenities: [String],
  images: [String],
  createdAt: Date,
  updatedAt: Date
}
```

**Follows**
```javascript
{
  userId: ObjectId,
  hostId: ObjectId,
  createdAt: Date
}
```

## Common Tasks

### Add a New Sport Type

1. Update `types/domain.ts`:
```typescript
export type SportType = "Badminton" | "Football" | ... | "NewSport";
```

2. Update models that use SportType (Venue, HostProfile)

3. Update i18n in `lib/i18n.ts`:
```typescript
sport: {
  // ... existing
  NewSport: "New Sport Name"
}
```

### Create a New Page

1. Create directory: `app/new-page/`
2. Create file: `app/new-page/page.tsx`
3. Use Navigation component for consistency:
```tsx
import { Navigation } from "@/components/Navigation";

export default function NewPage() {
  return (
    <>
      <Navigation />
      {/* Your content */}
    </>
  );
}
```

### Add New API Endpoint

1. Create: `app/api/resource/route.ts`
2. Export async functions: `GET`, `POST`, `PATCH`, `DELETE`
3. Connect to MongoDB: `await connectToDatabase();`
4. Return `NextResponse.json(data);`

Example:
```typescript
export async function GET(request: Request) {
  await connectToDatabase();
  const data = await YourModel.find();
  return NextResponse.json(data);
}
```

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
- Check MONGODB_URI in .env.local
- Verify IP is whitelisted in MongoDB Atlas
- Ensure database user exists and password is correct
- Check cluster is running and not paused

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
```bash
# Find and kill process using port 3000
# On macOS/Linux:
lsof -i :3000
kill -9 <PID>

# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Module Not Found
```
Error: Cannot find module '@/components/...'
```
- Check file path in import
- Verify file exists
- Restart dev server with `npm run dev`

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

## Performance Tips

1. **Use Lean Queries**: `.lean()` returns plain objects (faster)
2. **Pagination**: Add `limit()` and `skip()` for large result sets
3. **Indexing**: Key fields are already indexed
4. **Caching**: Server components cache by default
5. **Images**: Use Next.js Image component

## Security Checklist

- [ ] Never commit `.env.local` (in .gitignore)
- [ ] Use strong MongoDB passwords
- [ ] Enable IP whitelisting in MongoDB Atlas
- [ ] Validate all form inputs
- [ ] Sanitize query parameters
- [ ] Use HTTPS in production
- [ ] Set secure cookies
- [ ] Implement rate limiting (future)

## Production Deployment

### Vercel Deployment

1. Push code to GitHub
2. Connect repo to Vercel
3. Add environment variables:
   - `MONGODB_URI` - Production MongoDB URI
   - `NEXT_PUBLIC_APP_URL` - Your production domain
4. Deploy with `git push`

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://prod-user:prod-password@prod-cluster.mongodb.net/pickup
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Support

- Check existing issues on GitHub
- Review error messages in browser console
- Check MongoDB Atlas logs
- Review Next.js documentation

## Next Steps

1. ✅ Set up environment
2. ✅ Run development server
3. ✅ Explore the app at http://localhost:3000
4. ✅ Test creating a pickup
5. ✅ Test registering for a pickup
6. 📝 Implement authentication (NextAuth.js)
7. 💳 Add payment processing (Stripe)
8. 📧 Add email notifications
9. 🚀 Deploy to Vercel

---

**Happy building! 🎉**
