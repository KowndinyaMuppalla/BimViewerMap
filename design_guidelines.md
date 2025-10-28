# Design Guidelines: 3D BIM Visualization Platform

## Design Approach

**Selected Approach**: Design System - Fluent Design hybrid with CAD/BIM industry standards

**Rationale**: This is a utility-focused, information-dense professional application where efficiency, precision, and clarity are paramount. Drawing inspiration from industry leaders like Autodesk's BIM 360, Rhino, and professional CAD interfaces.

**Core Principles**:
- Technical precision over decorative elements
- Maximize viewport real estate for 3D content
- Dark UI to reduce eye strain during extended viewing sessions
- Clear visual hierarchy for complex data
- Professional, enterprise-grade aesthetic

---

## Typography System

**Font Stack**:
- Primary: Inter (via Google Fonts CDN) - exceptional legibility at small sizes for technical data
- Monospace: JetBrains Mono - for coordinate displays, measurements, IFC property values

**Type Scale**:
- Headings (H1): 24px, font-weight 600 - panel titles, building name
- Headings (H2): 18px, font-weight 600 - section headers (Floor Selector, Properties)
- Body Text: 14px, font-weight 400 - standard UI labels, descriptions
- Small Text: 12px, font-weight 400 - metadata, technical specs, property values
- Monospace Data: 13px, font-weight 400 - coordinates, measurements, IFC values

**Line Heights**: 1.5 for body text, 1.2 for headings, 1.4 for data displays

---

## Layout System

**Spacing Primitives**: Tailwind units of 1, 2, 4, 6, 8 for consistent rhythm
- Tight spacing (p-1, p-2): Icon buttons, compact controls
- Standard spacing (p-4, gap-4): Panel content, form fields
- Section spacing (p-6, p-8): Panel headers, major divisions

**Application Structure**:

**Split-Screen Layout** (60/40 ratio):
- Left Side (60%): Full-height 3D viewer canvas with integrated controls
- Right Side (40%): Collapsible control panel with map, floor selector, and properties

**Responsive Behavior**:
- Desktop (1920px+): Full split-screen with visible panels
- Tablet (768px-1919px): Map becomes overlay with toggle button, 3D viewer takes 70% width
- Mobile (< 768px): Single view with bottom sheet for controls, full-screen 3D viewer

**Canvas Controls Positioning**:
- Top-left overlay: Building name, floor indicator (floating badge)
- Top-right overlay: View controls (Home, Zoom In/Out, Reset Camera)
- Bottom-left overlay: Coordinate display, measurement tools
- Bottom-right overlay: View mode toggles (Perspective/Orthographic)

---

## Component Library

### Navigation & Controls

**Top Application Bar** (h-14):
- Logo/app name on left
- Center: Project/file name breadcrumb
- Right: Settings icon, help icon, user profile menu
- Fixed position, subtle shadow

**3D Viewport Controls** (floating overlays):
- **Home Button**: Large circular button (w-12 h-12) with house icon
- **Zoom Controls**: Vertical stack of two buttons (+/-), rounded corners
- **Pan/Orbit Mode Toggle**: Segmented control (radio group)
- All controls use semi-transparent background with backdrop blur

**Floor Selector Component**:
- Vertical pill-style tabs showing floor levels (B2, B1, G, 1, 2, 3, etc.)
- Active floor: Solid fill with white text
- Inactive floors: Border-only with hover state
- "All Floors" option at top
- Height-limited with scroll for buildings > 10 floors

### Map Component

**2D Map Panel**:
- Embedded map viewer (Leaflet/Mapbox GL)
- Building footprint highlighted with outline
- Zoom controls bottom-right of map
- "Locate on Map" button to sync with 3D view
- Collapsible with chevron toggle (saves space)
- Default height: 40% of right panel

### Data Display

**Properties Panel** (Attribute Viewer):
- Accordion-style sections: General, Geometry, Materials, Custom Properties
- Each property displayed as key-value pair
- Key: 12px medium weight, neutral tone
- Value: 13px monospace, slightly brighter
- Copy button next to values for technical data
- Search/filter input at top of panel
- Scrollable container with sticky section headers

**Selection Indicator**:
- Selected element highlighted in 3D with outline glow
- Element name displayed in floating tooltip near cursor
- Quick info card appears in bottom-center: Type, ID, Floor

### Forms & Inputs

**Search/Filter Input**:
- Height: h-10
- Rounded: rounded-lg
- Icon prefix (magnifying glass from Heroicons)
- Clear button (X) when text present
- Subtle border with focus state glow

**Buttons**:
- Primary: Height h-10, padding px-6, rounded-lg, medium font-weight
- Secondary: Same dimensions with border-only treatment
- Icon-only: Square w-10 h-10, rounded-lg
- Small: h-8, px-4 for compact spaces

**Toggle Switches**: For view modes (wireframe, shaded, transparent)
- Standard switch component, 48px wide, 24px tall

### Loading & Feedback

**Loading States**:
- Full-screen loader for initial IFC file load: Spinner with "Loading model..." text
- Progress bar for large files with percentage
- Skeleton screens for property panel while fetching attributes

**Notifications/Toasts**:
- Top-right corner, 320px wide
- Success/Error/Info variants
- 4-second auto-dismiss
- Stacked for multiple notifications

---

## Animations

**Minimal, Purposeful Motion**:
- Camera transitions: Smooth easing (400ms) when "Go to Home" or floor changes
- Panel collapse/expand: 200ms ease-in-out
- Hover states: Instant (no transition) for technical precision
- Map zoom: Native map library animations only
- NO decorative animations - maintain professional CAD application feel

---

## Visual Hierarchy & Organization

**Information Density**:
- Compact spacing in property lists (gap-1 between items)
- Generous padding around major sections (p-6)
- Visual separation via subtle borders, not excessive whitespace

**Z-Index Layers**:
1. Base layer: 3D canvas (z-0)
2. Floating controls: (z-10)
3. Side panels: (z-20)
4. Modals/dialogs: (z-30)
5. Toasts: (z-40)

**Panel Design**:
- All panels use subtle backdrop blur effect
- Translucent backgrounds to maintain 3D context visibility
- Crisp 1px borders for definition
- Shadow depth for floating panels

---

## Icons & Assets

**Icon Library**: Heroicons (via CDN) - comprehensive set for technical applications
- Regular weight for standard UI
- Solid weight for active states
- Size: 20px (w-5 h-5) for standard buttons, 16px (w-4 h-4) for compact areas

**3D Model Placeholder**: Use gray grid plane pattern while IFC loads

**No Marketing Images**: This is a technical application - all visual content is functional (maps, 3D models, technical diagrams)

---

## Accessibility & Usability

**Keyboard Navigation**:
- Tab order: Top bar → Left controls → 3D viewer → Right panel
- Spacebar: Toggle between pan/orbit modes
- Number keys (1-9): Quick floor selection
- H key: Return to home view
- ESC: Deselect element, close modals

**Screen Reader Support**:
- ARIA labels for all icon-only buttons
- Live regions for coordinate displays and selection info
- Descriptive alt text for map markers

**High-Contrast Support**: Ensure text meets WCAG AA standards against dark backgrounds

---

## Key Differentiators

This design emphasizes **professional-grade precision** over consumer aesthetics:
- Maximized viewport real estate
- Technical data prominence
- Spatial awareness through translucent overlays
- Industry-standard dark interface
- Zero visual clutter or decorative elements

The result: A tool that architects, engineers, and BIM coordinators can use efficiently for hours without fatigue, maintaining focus on the 3D model and technical data.