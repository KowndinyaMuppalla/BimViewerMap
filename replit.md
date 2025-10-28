# BIM Viewer Pro

A professional 3D Building Information Modeling (BIM) visualization platform built with React, Three.js, Express, and Leaflet.

## Project Overview

BIM Viewer Pro is a sophisticated web application designed for architects, engineers, and BIM coordinators to visualize commercial buildings with multiple floors, navigate through 3D models, and inspect element properties. The application features georeferenced mapping, floor-level navigation, and interactive 3D visualization.

## Architecture

### Tech Stack
- **Frontend**: React 18, TypeScript, Vite
- **3D Rendering**: Three.js, React Three Fiber, Drei
- **Mapping**: Leaflet, React Leaflet
- **Styling**: Tailwind CSS, Shadcn UI
- **State Management**: TanStack Query (React Query)
- **Backend**: Express.js, Node.js
- **Database**: In-memory storage (MemStorage)

### Key Features Implemented

1. **Professional BIM Interface**
   - Dark theme optimized for CAD/BIM workflows
   - Split-screen layout (3D viewer + control panel)
   - Responsive design with breakpoints

2. **Data Model**
   - Buildings with georeferenced coordinates
   - Multi-floor support with elevation data
   - IFC elements with properties and metadata

3. **Backend API Endpoints**
   - `GET /api/buildings` - List all buildings with floor data
   - `GET /api/buildings/:id` - Get specific building data
   - `GET /api/buildings/:buildingId/elements` - Get IFC elements
   - `GET /api/floors/:floorId/elements` - Get elements by floor
   - `POST /api/buildings`, `/api/floors`, `/api/elements` - Create new data

4. **Frontend Components**
   - **BIMViewer**: Main application container
   - **IFCModel**: 3D model component with element selection
   - **PropertiesPanel**: Collapsible property inspector
   - **FloorSelector**: Multi-floor navigation
   - **MapContainer**: Georeferenced 2D map view

5. **Interactive Features**
   - Element selection via 3D raycasting
   - Floor-based visibility filtering
   - Camera controls (orbit, pan, zoom, home)
   - Map synchronization with building location
   - Property search and filtering

## Project Structure

```
/client
  /src
    /components
      IFCModel.tsx          # 3D model component
      /ui                   # Shadcn UI components
    /lib
      leafletFix.ts         # Leaflet marker icon fix
      queryClient.ts        # TanStack Query setup
    /pages
      BIMViewer.tsx         # Main viewer page
    index.css               # Professional dark theme tokens
    App.tsx                 # App router

/server
  routes.ts                 # API endpoints
  storage.ts                # In-memory data storage
  index.ts                  # Express server

/shared
  schema.ts                 # TypeScript types and Zod schemas

design_guidelines.md        # Professional BIM design system
```

## Design System

The application follows a professional CAD/BIM design system with:
- **Colors**: Dark background (#141822) with blue primary (#3b82f6)
- **Typography**: Inter for UI, JetBrains Mono for technical data
- **Spacing**: Consistent 4px grid system
- **Components**: Shadcn UI with custom BIM-specific variants

## Current Status

### Completed
✅ Schema definition with TypeScript types
✅ Backend API with all CRUD endpoints
✅ In-memory storage with sample data seeding
✅ Professional dark theme implementation
✅ Responsive UI layout
✅ Floor selector with state management
✅ Properties panel with collapsible sections
✅ Map integration with Leaflet
✅ Loading and empty states
✅ Element selection architecture

### Known Issues
⚠️ React Three Fiber rendering errors due to library version compatibility
⚠️ IFC model uses demo geometry instead of actual IFC file loading (web-ifc-three compatibility issues with Three.js versions)

### Next Steps (Future Enhancements)
1. Resolve Three.js/React dependencies for stable 3D rendering
2. Integrate actual IFC file loading (when web-ifc-three compatibility is resolved)
3. Add measurement tools
4. Implement floor plan 2D mode
5. Add element filtering by category
6. Implement model clipping planes

## Development

### Running Locally
```bash
npm install
npm run dev
```

### API Examples
```bash
# Get all buildings with floors
curl http://localhost:5000/api/buildings

# Get building elements
curl http://localhost:5000/api/buildings/:id/elements
```

## Sample Data

The application includes a pre-seeded commercial building:
- **Name**: Commercial Building - Times Square
- **Location**: 40.7489°N, 73.9680°W
- **Floors**: 8 floors (B2 to 5th)
- **Elements**: 2 sample IFC elements (wall, slab)

## User Experience

1. **Loading**: Beautiful loading state with spinner
2. **Building Overview**: Header shows building name and floor count
3. **3D Navigation**: Orbit/pan modes with camera controls
4. **Floor Selection**: Click floor buttons to isolate specific levels
5. **Element Inspection**: Click 3D elements to view properties
6. **Map View**: Collapsible map shows building location
7. **Properties**: Searchable, organized property panels

## Design Philosophy

The interface prioritizes:
- **Precision over decoration**: Clean, technical aesthetic
- **Information density**: Maximized viewport real estate
- **Professional workflow**: Dark UI reduces eye strain
- **Spatial awareness**: Translucent overlays maintain 3D context
- **Efficiency**: Keyboard shortcuts and optimized interactions
