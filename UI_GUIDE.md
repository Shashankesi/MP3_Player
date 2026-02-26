# SoundWave - User Interface Guide

## 🎵 What Users Will See

### 1. Login Page
```
┌─────────────────────────────────┐
│    SoundWave Music Player       │
│                                 │
│       Welcome Back! 👋          │
│    Login to SoundWave           │
│                                 │
│  Email: [________________]      │
│  Password: [________________]   │
│                                 │
│  [ Login Button ]              │
│                                 │
│  Don't have account? Register   │
└─────────────────────────────────┘
```

### 2. Register Page
```
┌─────────────────────────────────┐
│    SoundWave Music Player       │
│                                 │
│     Create Account 📝           │
│    Join SoundWave today         │
│                                 │
│  Name: [________________]       │
│  Email: [________________]      │
│  Password: [________________]   │
│  Confirm: [________________]    │
│                                 │
│  [ Register Button ]           │
│                                 │
│  Already have account? Login    │
└─────────────────────────────────┘
```

### 3. Home Page (Main View)
```
┌──────────────────────────────────────────────────┐
│  🎵 Home  Upload  Profile  |  Welcome, User  ✕   │
├──────────────────────────────────────────────────┤
│                                                  │
│  Welcome to SoundWave                           │
│  Discover and enjoy your favorite music         │
│                                                  │
│  [    🔍 Search songs or artists...    ]       │
│                                                  │
│  All Songs (12)                                 │
│  ┌──────────────┬──────────────┬────────────┐   │
│  │ 🎵 Song 1    │ 🎵 Song 2    │ 🎵 Song 3  │   │
│  │ Artist: A    │ Artist: B    │ Artist: C  │   │
│  │ [Play] [❤]  │ [Play] [❤]  │ [Play] [❤]│   │
│  │ 245 plays    │ 189 plays    │ 456 plays  │   │
│  └──────────────┴──────────────┴────────────┘   │
│                                                  │
│  ✨ Recommended for You                         │
│  ┌──────────────┬──────────────┬────────────┐   │
│  │ 🎵 Song R1   │ 🎵 Song R2   │ 🎵 Song R3 │   │
│  │ [Play] [❤]  │ [Play] [❤]  │ [Play] [❤]│   │
│  └──────────────┴──────────────┴────────────┘   │
└──────────────────────────────────────────────────┘
```

### 4. Bottom Music Player
```
┌──────────────────────────────────────────────────┐
│  0:30  ▓▓▓▓░░░░░░░░  2:45                       │
│                                                  │
│  [🎵] Now Playing  [◀◀] [▶▶] [▶▶] [🔊]──●       │
│       Artist Name       Previous Play Next Volume │
│                                                  │
└──────────────────────────────────────────────────┘
```

### 5. Upload Page
```
┌──────────────────────────────────────────────────┐
│  🎵 Home  Upload  Profile  |  Welcome, User  ✕   │
├──────────────────────────────────────────────────┤
│                                                  │
│  Upload Your Song                              │
│  Share your music with the world               │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  ☁️  Click to upload MP3               │   │
│  │      or drag and drop                   │   │
│  │  ✅ song.mp3                            │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  Title: [________________]                     │
│  Artist: [________________]                    │
│  Album: [________________]      Genre: Pop     │
│  Duration: [180] (seconds)                     │
│  Thumbnail: [________________]                 │
│                                                  │
│  [ Upload Song ]                               │
│                                                  │
└──────────────────────────────────────────────────┘
```

### 6. Profile Page
```
┌──────────────────────────────────────────────────┐
│  🎵 Home  Upload  Profile  |  Welcome, User  ✕   │
├──────────────────────────────────────────────────┤
│  ╔══════════════════════════════════════════╗   │
│  ║ John Doe                       ✨Green   ║   │
│  ║ john.doe@example.com                     ║   │
│  ║ Member since Jan 15, 2024                ║   │
│  ╚══════════════════════════════════════════╝   │
│                                                  │
│  ❤️ Your Liked Songs (5)                         │
│  ┌──────────────┬──────────────┬────────────┐   │
│  │ 🎵 Liked 1   │ 🎵 Liked 2   │ 🎵 Liked 3 │   │
│  │ [Once] [❤]  │ [Twice] [❤] │ [Thrice][❤]│   │
│  │ 245 plays    │ 189 plays    │ 456 plays  │   │
│  └──────────────┴──────────────┴────────────┘   │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme

### Dark Theme
```
Background:     #0f0f0f (Very Dark Gray)
Cards:          #1a1a1a (Dark Gray)
Card Hover:     #2a2a2a (Medium Dark Gray)
Text Primary:   #ffffff (White)
Text Secondary: #a0a0a0 (Light Gray)
Accent Primary: #1db954 (Spotify Green)
Accent Hover:   #1ed760 (Brighter Green)
```

### Component Colors
```
Player Bar:     Gradient from #1a1a1a → #2a2a2a
Buttons:        #1db954 (Primary Green)
Borders:        #2a2a2a
Shadows:        rgba(0,0,0,0.5)
```

---

## 📱 Responsive Breakpoints

### Mobile (320px - 767px)
```
- Single column layout
- Full-width cards
- Touch-friendly buttons
- Bottom player fixed
- Menu collapses to icons
```

### Tablet (768px - 1023px)
```
- 2-column grid
- Optimized padding
- Full navbar visible
- Medium size cards
```

### Desktop (1024px+)
```
- 4-column grid
- Maximum spacing
- Full features visible
- Enhanced hover states
```

---

## 🎭 Interactive States

### Song Card States
```
Normal:     Light gray border
Hover:      Green border + Darker background
Playing:    Green highlight
Liked:      Red heart icon visible
```

### Button States
```
Normal:     Green (#1db954)
Hover:      Brighter green (#1ed760)
Active:     Pressed animation
Disabled:   Gray (50% opacity)
```

### Input States
```
Normal:     Dark gray background
Focus:      Green border outline
Error:      Light red border
Valid:      Light green border
```

---

## 🎬 Animations

### Page Transitions
```
Duration: 300ms
Type: Fade-in + Slide-up
Easing: ease-in-out
```

### Component Hover
```
Duration: 300ms
Effects:
- Scale: 1 → 1.05
- Color: transition
```

### Loading Spinner
```
Animation: Rotating spinner
Color: Green (#1db954)
Border: Dark background
```

### Toast Notifications
```
Position: Top-right
Duration: 3 seconds
Animation: Fade-in + Auto-dismiss
Types: Success (green), Error (red), Info (blue)
```

---

## 🎵 Player Controls

### Seekbar
```
Length: Full width (minus time displays)
Thumb Size: 14px circle
Color: Green (#1db954)
Track: Light gray background
Glow: Green shadow on interaction
```

### Volume Slider
```
Width: 100px in player bar
Range: 0 - 100%
Visual: Green accent bar
Thumb: Same as seekbar
```

### Playback Buttons
```
Size: Medium (normal) to Large (play)
Spacing: 6px gap
Hover: Color brightens
Active: Scale animation
```

---

## 📊 Typography

### Headings
```
H1: 48px, Bold, #ffffff
H2: 32px, Bold, #ffffff
H3: 24px, Bold, #ffffff
H4: 18px, Bold, #ffffff
```

### Body Text
```
Large: 16px, Regular, #ffffff
Normal: 14px, Regular, #a0a0a0
Small: 12px, Regular, #808080
```

### Font Family
```
Primary: -apple-system, BlinkMacSystemFont, "Segoe UI"
Fallback: Arial, sans-serif
```

---

## 🖼️ Imagery

### Thumbnails
```
Size: 300x300px (cards)
Size: 60x60px (player bar)
Fallback: Placeholder image (gray background)
Border-radius: 8px
Object-fit: cover
```

### Icons
```
Library: react-icons
Size: 16px - 48px (varies by use)
Color: Inherits from text or primary color
```

---

## 📈 Layout Grids

### Home Grid
```
Mobile:    1 column (100% width - 8px padding)
Tablet:    2 columns (50% width - 12px gap)
Desktop:   4 columns (25% width - 24px gap)
```

### Container
```
Max-width: 1280px
Padding: 16px (mobile) → 32px (desktop)
Margin: 0 auto (centered)
```

---

## 🔔 Notifications

### Toast Types
```
Success: Green background (#10b981)
Error:   Red background (#ef4444)
Warning: Yellow background (#f59e0b)
Info:    Blue background (#3b82f6)

All have white text and auto-dismiss
```

### Messages
```
"✅ Login successful!"
"❌ Email already in use"
"⬆️ Song uploaded successfully!"
"❤️ Added to liked songs"
```

---

## 🎯 User Flow Diagram

```
START
  ↓
  ├─→ [Already logged in?]
  │      ├─→ Yes → HOME PAGE
  │      └─→ No → LOGIN/REGISTER
  │
  ├─→ LOGIN PAGE
  │      ↓
  │      [Enter credentials]
  │      ↓
  │      → HOME PAGE
  │
  ├─→ HOME PAGE
  │      ├→ [Search] → Filter results
  │      ├→ [Play] → PLAYER ACTIVE
  │      ├→ [Like] → Add to favorites
  │      ├→ [Upload] → UPLOAD PAGE
  │      └→ [Profile] → PROFILE PAGE
  │
  ├─→ UPLOAD PAGE
  │      ↓
  │      [Select MP3 + Fill form]
  │      ↓
  │      → HOME PAGE
  │
  └─→ PROFILE PAGE
         ├→ [View liked songs]
         └→ [Back to home]
```

---

## ✨ UI/UX Highlights

1. **Glassmorphism**: Semi-transparent cards with blur effect
2. **Smooth Transitions**: 300ms ease-in-out on all interactions
3. **Consistent Spacing**: 8px/16px/24px/32px system
4. **Color Hierarchy**: Primary green accent on important elements
5. **Clear Typography**: Large headings, readable body text
6. **Responsive Grid**: Adapts to all screen sizes
7. **Loading States**: Clear visual feedback while loading
8. **Error Handling**: Helpful error messages in toast
9. **Feedback**: Hover effects, animations, notifications
10. **Accessibility**: High contrast, readable fonts, logical flow

---

## 🎪 Easter Eggs / Fun Elements

- Heart animation on like button ❤️
- Player bar glow effect on active song
- Smooth scrolling
- Loading spinner animation
- Toast notifications with emojis
- Gradient backgrounds
- Hover scale effects

---

This UI design provides an excellent user experience that rivals professional music streaming apps!
