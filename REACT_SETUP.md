# React + shadcn + Tailwind + TypeScript Setup Guide

## Current Status
The codebase is currently a vanilla JavaScript application. This guide will help you set up a React + shadcn + Tailwind + TypeScript project structure.

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

## Step 1: Initialize React + TypeScript Project

If you want to create a new React app alongside the existing vanilla JS app:

```bash
# Option A: Create new React app in a separate directory
npx create-next-app@latest react-app --typescript --tailwind --app --no-src-dir

# Option B: Or use Vite (lighter, faster)
npm create vite@latest react-app -- --template react-ts
cd react-app
npm install
```

## Step 2: Install shadcn/ui

```bash
# Navigate to your React project directory
cd react-app  # or your project directory

# Initialize shadcn/ui
npx shadcn@latest init

# When prompted:
# - Would you like to use TypeScript? → Yes
# - Which style would you like to use? → Default
# - Which color would you like to use as base color? → Slate
# - Where is your global CSS file? → app/globals.css (or src/index.css for Vite)
# - Would you like to use CSS variables for colors? → Yes
# - Where is your tailwind.config.js located? → (default)
# - Configure the import alias for components? → @/components
# - Configure the import alias for utils? → @/lib/utils
```

## Step 3: Install Required Dependencies

```bash
npm install framer-motion lucide-react
npm install -D tailwindcss-animate
```

## Step 4: Verify Project Structure

Your project should have:
```
react-app/
├── components/
│   └── ui/          # shadcn components go here
├── lib/
│   └── utils.ts     # cn() utility function
├── app/              # Next.js app directory (or src/ for Vite)
│   ├── globals.css   # Global styles with Tailwind
│   └── page.tsx      # Main page
├── tailwind.config.ts
├── tsconfig.json
└── components.json   # shadcn config
```

## Step 5: Important Notes

### Why `/components/ui` folder is important:
- shadcn/ui uses this as the default location for all UI components
- It keeps components organized and follows shadcn conventions
- Other developers expect components here when using shadcn
- Makes it easy to add more shadcn components later

### Path Aliases:
Make sure your `tsconfig.json` has:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Step 6: Component Integration

The component files have been created in:
- `components/ui/shape-landing-hero.tsx` - Main component
- `components/ui/demo.tsx` - Demo usage example

## Step 7: Usage

Import and use the component in your pages:

```tsx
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

### If `@/` imports don't work:
1. Check `tsconfig.json` has correct path aliases
2. For Vite, also add to `vite.config.ts`:
```ts
import path from "path"
export default {
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}
```

### If Tailwind styles don't apply:
1. Ensure `globals.css` (or `index.css`) imports Tailwind:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### If framer-motion animations don't work:
- Ensure you're using `"use client"` directive in Next.js app router
- For Vite/standard React, this isn't needed

