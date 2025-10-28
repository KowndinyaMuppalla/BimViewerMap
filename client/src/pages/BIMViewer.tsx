import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Building2, Home, ZoomIn, ZoomOut, Move, MousePointer2, Layers, ChevronRight, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { IFCModel } from "@/components/IFCModel";
import type { ViewState, FloorInfo, ModelElement, BuildingData, IfcElement } from "@shared/schema";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import "leaflet/dist/leaflet.css";
import "@/lib/leafletFix";

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

function Scene({ 
  selectedFloorId, 
  onElementSelect 
}: { 
  selectedFloorId: string | undefined;
  onElementSelect: (expressId: number) => void;
}) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[15, 15, 15]} />
      <OrbitControls enableDamping dampingFactor={0.05} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />
      <gridHelper args={[50, 50, "#4a5568", "#2d3748"]} />
      
      <IFCModel 
        selectedFloorId={selectedFloorId} 
        onElementSelect={onElementSelect}
      />
      
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[50, 0.1, 50]} />
        <meshStandardMaterial color="#1a202c" />
      </mesh>
    </>
  );
}

function PropertyRow({ label, value }: { label: string; value: any }) {
  const displayValue = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value?.toString() || '-';
  
  return (
    <div className="flex justify-between items-start gap-4 py-1" data-testid={`property-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <span className="text-xs text-muted-foreground min-w-0 flex-1">{label}</span>
      <span className="text-xs font-mono text-foreground font-medium text-right break-all">{displayValue}</span>
    </div>
  );
}

function PropertiesPanel({ element }: { element: IfcElement | null }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [generalOpen, setGeneralOpen] = useState(true);
  const [geometryOpen, setGeometryOpen] = useState(true);
  const [materialsOpen, setMaterialsOpen] = useState(true);
  const [customOpen, setCustomOpen] = useState(true);

  if (!element) {
    return (
      <Card className="h-full flex flex-col" data-testid="properties-panel-empty">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">Properties</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-2">
            <MousePointer2 className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Select an element to view properties</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const properties = element.properties || {};
  const filteredProperties = Object.entries(properties).filter(([key, value]) =>
    key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    value?.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="h-full flex flex-col" data-testid="properties-panel">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">Properties</CardTitle>
        <Badge variant="secondary" className="mt-2 w-fit" data-testid="element-type-badge">
          {element.type}
        </Badge>
        {element.name && (
          <p className="text-sm font-medium mt-2" data-testid="element-name">{element.name}</p>
        )}
      </CardHeader>
      <div className="px-6 pb-4">
        <Input
          type="search"
          placeholder="Search properties..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-10"
          data-testid="input-search-properties"
        />
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <CardContent className="pt-4 space-y-2">
          <Collapsible open={generalOpen} onOpenChange={setGeneralOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover-elevate active-elevate-2 rounded-md px-2 -mx-2" data-testid="button-toggle-general">
              <span className="text-sm font-semibold">General</span>
              {generalOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 space-y-1 px-2">
              <PropertyRow label="Express ID" value={element.expressId} />
              <PropertyRow label="Global ID" value={properties.GlobalId} />
              <PropertyRow label="Name" value={properties.Name} />
              <PropertyRow label="Description" value={properties.Description} />
              <PropertyRow label="Object Type" value={properties.ObjectType} />
              <PropertyRow label="Tag" value={properties.Tag} />
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          <Collapsible open={geometryOpen} onOpenChange={setGeometryOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover-elevate active-elevate-2 rounded-md px-2 -mx-2" data-testid="button-toggle-geometry">
              <span className="text-sm font-semibold">Geometry</span>
              {geometryOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 space-y-1 px-2">
              <PropertyRow label="Overall Height" value={properties.OverallHeight ? `${properties.OverallHeight} mm` : '-'} />
              <PropertyRow label="Overall Width" value={properties.OverallWidth ? `${properties.OverallWidth} mm` : '-'} />
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          <Collapsible open={materialsOpen} onOpenChange={setMaterialsOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover-elevate active-elevate-2 rounded-md px-2 -mx-2" data-testid="button-toggle-materials">
              <span className="text-sm font-semibold">Materials</span>
              {materialsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 space-y-1 px-2">
              <PropertyRow label="Material" value={properties.Material} />
              <PropertyRow label="Load Bearing" value={properties.LoadBearing} />
              <PropertyRow label="Fire Rating" value={properties.FireRating} />
              <PropertyRow label="Acoustic Rating" value={properties.AcousticRating} />
            </CollapsibleContent>
          </Collapsible>

          {filteredProperties.length > 0 && (
            <>
              <Separator />
              <Collapsible open={customOpen} onOpenChange={setCustomOpen}>
                <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover-elevate active-elevate-2 rounded-md px-2 -mx-2" data-testid="button-toggle-custom">
                  <span className="text-sm font-semibold">All Properties</span>
                  {customOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-2 space-y-1 px-2">
                  {filteredProperties.map(([key, value]) => (
                    <PropertyRow key={key} label={key} value={value} />
                  ))}
                </CollapsibleContent>
              </Collapsible>
            </>
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
}

export default function BIMViewer() {
  const [viewState, setViewState] = useState<ViewState>({
    mode: 'orbit',
    selectedFloorId: 'all',
  });
  const [selectedElement, setSelectedElement] = useState<IfcElement | null>(null);
  const [mapCollapsed, setMapCollapsed] = useState(false);
  const controlsRef = useRef<OrbitControlsType>(null);
  const { toast } = useToast();

  const { data: buildings, isLoading: buildingsLoading } = useQuery<BuildingData[]>({
    queryKey: ['/api/buildings'],
  });

  const currentBuilding = buildings?.[0];
  const buildingId = currentBuilding?.id;

  const { data: elements, isLoading: elementsLoading } = useQuery<IfcElement[]>({
    queryKey: ['/api/buildings', buildingId, 'elements'],
    enabled: !!buildingId,
  });

  useEffect(() => {
    if (buildings && buildings.length > 0 && buildings[0] && buildings[0].floors && !buildingsLoading) {
      toast({
        title: "Building Loaded",
        description: `${buildings[0].name} - ${buildings[0].floors.length} floors`,
      });
    }
  }, [buildings, buildingsLoading, toast]);

  const handleSelectFloor = (floorId: string) => {
    setViewState(prev => ({ ...prev, selectedFloorId: floorId }));
    
    if (floorId !== 'all') {
      const floor = currentBuilding?.floors.find(f => f.id === floorId);
      if (floor) {
        toast({
          title: "Floor Selected",
          description: `${floor.floorName} - ${floor.elevation?.toFixed(1)}m elevation`,
        });
      }
    }
  };

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
      toast({
        title: "Camera Reset",
        description: "View returned to home position",
      });
    }
  };

  const handleElementSelect = useCallback((expressId: number) => {
    if (buildingId) {
      const element = elements?.find(el => el.expressId === expressId);
      if (element) {
        setSelectedElement(element);
        toast({
          title: "Element Selected",
          description: `${element.name || element.type}`,
        });
      }
    }
  }, [buildingId, elements, toast]);

  const handleSelectElement = () => {
    if (elements && elements.length > 0) {
      setSelectedElement(elements[0]);
      toast({
        title: "Element Selected",
        description: `${elements[0].name || elements[0].type}`,
      });
    }
  };

  const handleMapClick = () => {
    toast({
      title: "Map Synchronized",
      description: "3D view focused on building location",
    });
  };

  if (buildingsLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 mx-auto animate-spin text-primary" />
          <div>
            <h2 className="text-lg font-semibold">Loading BIM Model</h2>
            <p className="text-sm text-muted-foreground">Initializing 3D viewer and building data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentBuilding || !currentBuilding.floors) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Building2 className="w-12 h-12 mx-auto text-muted-foreground" />
          <div>
            <h2 className="text-lg font-semibold">No Building Data</h2>
            <p className="text-sm text-muted-foreground">No building models available to display</p>
          </div>
        </div>
      </div>
    );
  }

  const buildingLocation = [currentBuilding.latitude, currentBuilding.longitude] as [number, number];

  return (
    <div className="h-screen w-full flex flex-col bg-background">
      <header className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0" data-testid="header-main">
        <div className="flex items-center gap-3">
          <Building2 className="w-5 h-5 text-primary" />
          <div>
            <h1 className="text-sm font-semibold" data-testid="text-app-title">BIM Viewer Pro</h1>
            <p className="text-xs text-muted-foreground" data-testid="text-project-name">{currentBuilding.name}</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <div className="absolute top-4 left-4 z-10 bg-card/80 backdrop-blur-sm border border-card-border rounded-md px-3 py-2 shadow-md" data-testid="info-building">
            <p className="text-xs font-semibold" data-testid="text-current-floor">
              {viewState.selectedFloorId === 'all' 
                ? 'All Floors' 
                : currentBuilding.floors.find(f => f.id === viewState.selectedFloorId)?.floorName || 'Unknown Floor'}
            </p>
            <p className="text-xs text-muted-foreground font-mono">{currentBuilding.floors.length} Floors</p>
          </div>

          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
            <Button
              size="icon"
              variant="secondary"
              className="w-12 h-12 bg-card/80 backdrop-blur-sm shadow-md"
              onClick={handleResetCamera}
              data-testid="button-home"
            >
              <Home className="w-5 h-5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="w-12 h-12 bg-card/80 backdrop-blur-sm shadow-md"
              data-testid="button-zoom-in"
            >
              <ZoomIn className="w-5 h-5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="w-12 h-12 bg-card/80 backdrop-blur-sm shadow-md"
              data-testid="button-zoom-out"
            >
              <ZoomOut className="w-5 h-5" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4 z-10 flex gap-2">
            <Button
              size="sm"
              variant={viewState.mode === 'orbit' ? 'default' : 'secondary'}
              onClick={() => setViewState(prev => ({ ...prev, mode: 'orbit' }))}
              className="bg-card/80 backdrop-blur-sm shadow-md"
              data-testid="button-orbit-mode"
            >
              <MousePointer2 className="w-4 h-4 mr-2" />
              Orbit
            </Button>
            <Button
              size="sm"
              variant={viewState.mode === 'pan' ? 'default' : 'secondary'}
              onClick={() => setViewState(prev => ({ ...prev, mode: 'pan' }))}
              className="bg-card/80 backdrop-blur-sm shadow-md"
              data-testid="button-pan-mode"
            >
              <Move className="w-4 h-4 mr-2" />
              Pan
            </Button>
          </div>

          <div className="absolute bottom-4 right-4 z-10">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleSelectElement}
              disabled={!elements || elements.length === 0}
              className="bg-card/80 backdrop-blur-sm shadow-md"
              data-testid="button-select-element"
            >
              {elementsLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Loading Elements
                </>
              ) : (
                'Select Sample Element'
              )}
            </Button>
          </div>

          <Canvas className="w-full h-full" data-testid="canvas-3d">
            <Scene 
              selectedFloorId={viewState.selectedFloorId} 
              onElementSelect={handleElementSelect}
            />
          </Canvas>
        </div>

        <div className="w-[400px] border-l border-border flex flex-col shrink-0" data-testid="panel-right">
          <div className={mapCollapsed ? "h-12" : "h-[320px]"} data-testid="container-map">
            <div className="h-12 border-b border-border flex items-center justify-between px-4 hover-elevate active-elevate-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold">Location Map</span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setMapCollapsed(!mapCollapsed)}
                className="w-8 h-8"
                data-testid="button-toggle-map"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${mapCollapsed ? 'rotate-180' : ''}`} />
              </Button>
            </div>
            {!mapCollapsed && (
              <div className="h-[268px]" data-testid="map-container">
                <MapContainer
                  center={buildingLocation}
                  zoom={16}
                  className="h-full w-full"
                  zoomControl={true}
                >
                  <MapUpdater center={buildingLocation} />
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  />
                  <Marker 
                    position={buildingLocation}
                    eventHandlers={{
                      click: handleMapClick,
                    }}
                  >
                    <Popup>
                      <strong>{currentBuilding.name}</strong>
                      <br />
                      {currentBuilding.floors.length} floors
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            )}
          </div>

          <div className="border-b border-border p-4" data-testid="floor-selector">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">Floor Selector</span>
            </div>
            <ScrollArea className="h-[180px]">
              <div className="space-y-2 pr-4">
                <Button
                  variant={viewState.selectedFloorId === 'all' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => handleSelectFloor('all')}
                  data-testid="button-floor-all"
                >
                  <span className="font-medium">All Floors</span>
                </Button>
                {currentBuilding.floors.map((floor) => (
                  <Button
                    key={floor.id}
                    variant={viewState.selectedFloorId === floor.id ? 'default' : 'outline'}
                    className="w-full justify-between"
                    onClick={() => handleSelectFloor(floor.id)}
                    data-testid={`button-floor-${floor.id}`}
                  >
                    <span className="font-medium">{floor.floorName}</span>
                    <span className="text-xs font-mono text-muted-foreground">
                      {floor.elevation !== undefined ? `${floor.elevation.toFixed(1)}m` : '-'}
                    </span>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="flex-1 overflow-hidden">
            <PropertiesPanel element={selectedElement} />
          </div>
        </div>
      </div>
    </div>
  );
}
