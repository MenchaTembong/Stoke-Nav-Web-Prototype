# Component Integration - Installation Steps

## Quick Start

Since your current codebase is vanilla JavaScript, you have two options:

### Option 1: Create a New React App (Recommended)

```bash
# 1. Create new React + TypeScript project with Vite
npm create vite@latest react-app -- --template react-ts
cd react-app

# 2. Install dependencies
npm install

# 3. Install component dependencies
npm install framer-motion lucide-react clsx tailwind-merge

# 4. Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 5. Install shadcn/ui
npx shadcn@latest init

# 6. Copy the component files from this repo:
# - components/ui/shape-landing-hero.tsx
# - components/ui/demo.tsx
# - lib/utils.ts

# 7. Copy configuration files:
# - tsconfig.json (update paths if needed)
# - tailwind.config.ts
# - components.json
# - app/globals.css (or src/index.css for Vite)
```

### Option 2: Add React to Existing Project

If you want to keep everything in one project:

```bash
# 1. Install React and build tools
npm install react react-dom
npm install -D @vitejs/plugin-react vite typescript @types/react @types/react-dom

# 2. Install component dependencies
npm install framer-motion lucide-react clsx tailwind-merge

# 3. Install Tailwind
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 4. Initialize shadcn
npx shadcn@latest init

# 5. Create the folder structure:
mkdir -p components/ui lib app

# 6. Copy all the files provided
```

## File Structure After Setup

```
your-project/
├── components/
│   └── ui/
│       ├── shape-landing-hero.tsx  ✅ Created
│       └── demo.tsx                 ✅ Created
├── lib/
│   └── utils.ts                     ✅ Created
├── app/
│   └── globals.css                  ✅ Created
├── tsconfig.json                    ✅ Created
├── tailwind.config.ts               ✅ Created
├── components.json                  ✅ Created
└── package.json                     (update with dependencies)
```

## Required Dependencies

Add these to your `package.json`:

```json
{
  "dependencies": {
    "framer-motion": "^10.16.16",
    "lucide-react": "^0.294.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "tailwindcss-animate": "^1.0.7"
  }
}
```

Then run:
```bash
npm install
```

## Configuration Files Created

1. **tsconfig.json** - TypeScript configuration with path aliases (`@/*`)
2. **tailwind.config.ts** - Tailwind CSS configuration for shadcn
3. **components.json** - shadcn/ui configuration
4. **app/globals.css** - Global styles with Tailwind directives

## Why `/components/ui` Folder is Important

- **shadcn Convention**: All shadcn components are expected in `/components/ui`
- **Organization**: Keeps UI components separate from business logic
- **Discoverability**: Other developers know where to find UI components
- **Scalability**: Easy to add more shadcn components later
- **Tooling**: shadcn CLI automatically uses this path

## Usage Example

```tsx
// app/page.tsx or src/App.tsx
import { HeroGeometric } from "@/components/ui/shape-landing-hero"

export default function HomePage() {
  return (
    <HeroGeometric 
      badge="StrokeKinesis"
      title1="Prehospital Stroke"
      title2="Clinical Decision Support"
    />
  )
}
```

## Troubleshooting

### Import errors with `@/`:
- Verify `tsconfig.json` has correct `paths` configuration
- For Vite, add to `vite.config.ts`:
```ts
import path from "path"
export default {
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // or "./" for root
    },
  },
}
```

### Tailwind styles not applying:
- Ensure `globals.css` imports Tailwind directives
- Check `tailwind.config.ts` content paths include your files
- Restart dev server after config changes

### Framer Motion not working:
- Ensure `"use client"` directive is present (Next.js App Router)
- For Vite/standard React, directive not needed
- Check React version is 18+

## Next Steps

1. ✅ Component files created
2. ✅ Configuration files created
3. ⏳ Run installation commands above
4. ⏳ Import and use component in your app
5. ⏳ Customize props as needed

