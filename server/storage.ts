import { 
  type Building, 
  type InsertBuilding,
  type Floor,
  type InsertFloor,
  type IfcElement,
  type InsertIfcElement,
  type BuildingData,
  type FloorInfo
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getBuilding(id: string): Promise<Building | undefined>;
  getAllBuildings(): Promise<Building[]>;
  createBuilding(building: InsertBuilding): Promise<Building>;
  updateBuilding(id: string, building: Partial<InsertBuilding>): Promise<Building | undefined>;
  
  getFloorsByBuilding(buildingId: string): Promise<Floor[]>;
  getFloor(id: string): Promise<Floor | undefined>;
  createFloor(floor: InsertFloor): Promise<Floor>;
  
  getElementsByBuilding(buildingId: string): Promise<IfcElement[]>;
  getElementsByFloor(floorId: string): Promise<IfcElement[]>;
  getElement(id: string): Promise<IfcElement | undefined>;
  getElementByExpressId(buildingId: string, expressId: number): Promise<IfcElement | undefined>;
  createElements(elements: InsertIfcElement[]): Promise<IfcElement[]>;
  
  getBuildingData(buildingId: string): Promise<BuildingData | undefined>;
}

export class MemStorage implements IStorage {
  private buildings: Map<string, Building>;
  private floors: Map<string, Floor>;
  private ifcElements: Map<string, IfcElement>;

  constructor() {
    this.buildings = new Map();
    this.floors = new Map();
    this.ifcElements = new Map();
    
    this.seedSampleData();
  }

  private seedSampleData() {
    const buildingId = randomUUID();
    const building: Building = {
      id: buildingId,
      name: "Commercial Building - Times Square",
      latitude: 40.7489,
      longitude: -73.9680,
      floorCount: 8,
    };
    this.buildings.set(buildingId, building);

    const sampleFloors: InsertFloor[] = [
      { buildingId, floorNumber: -2, floorName: "B2", elevation: -6.0 },
      { buildingId, floorNumber: -1, floorName: "B1", elevation: -3.0 },
      { buildingId, floorNumber: 0, floorName: "Ground", elevation: 0 },
      { buildingId, floorNumber: 1, floorName: "1st Floor", elevation: 3.5 },
      { buildingId, floorNumber: 2, floorName: "2nd Floor", elevation: 7.0 },
      { buildingId, floorNumber: 3, floorName: "3rd Floor", elevation: 10.5 },
      { buildingId, floorNumber: 4, floorName: "4th Floor", elevation: 14.0 },
      { buildingId, floorNumber: 5, floorName: "5th Floor", elevation: 17.5 },
    ];

    sampleFloors.forEach(floor => {
      const id = randomUUID();
      this.floors.set(id, { ...floor, id });
    });

    const groundFloorId = Array.from(this.floors.values()).find(
      f => f.buildingId === buildingId && f.floorNumber === 0
    )?.id;

    const sampleElements: InsertIfcElement[] = [
      {
        buildingId,
        floorId: groundFloorId,
        expressId: 12345,
        type: "IfcWall",
        name: "Exterior Wall - North",
        properties: {
          GlobalId: "2O2Fr$t4X7Zf8NOew3FLOH",
          Name: "Exterior Wall - North",
          Description: "Precast concrete wall panel",
          ObjectType: "Wall",
          Tag: "W-001",
          OverallHeight: 3500,
          OverallWidth: 300,
          Material: "Concrete - 35 MPa",
          LoadBearing: true,
          FireRating: "R120",
          AcousticRating: "Rw 55 dB",
        }
      },
      {
        buildingId,
        floorId: groundFloorId,
        expressId: 12346,
        type: "IfcSlab",
        name: "Floor Slab - Ground",
        properties: {
          GlobalId: "3P3Gs$u5Y8Ag9OPfx4GMPI",
          Name: "Floor Slab - Ground",
          Description: "Reinforced concrete slab",
          ObjectType: "Slab",
          Tag: "S-001",
          OverallHeight: 200,
          Material: "Concrete - 40 MPa",
          LoadBearing: true,
          FireRating: "R180",
        }
      },
    ];

    sampleElements.forEach(element => {
      const id = randomUUID();
      this.ifcElements.set(id, { ...element, id });
    });
  }

  async getBuilding(id: string): Promise<Building | undefined> {
    return this.buildings.get(id);
  }

  async getAllBuildings(): Promise<Building[]> {
    return Array.from(this.buildings.values());
  }

  async createBuilding(insertBuilding: InsertBuilding): Promise<Building> {
    const id = randomUUID();
    const building: Building = { ...insertBuilding, id };
    this.buildings.set(id, building);
    return building;
  }

  async updateBuilding(id: string, updates: Partial<InsertBuilding>): Promise<Building | undefined> {
    const building = this.buildings.get(id);
    if (!building) return undefined;
    
    const updated = { ...building, ...updates };
    this.buildings.set(id, updated);
    return updated;
  }

  async getFloorsByBuilding(buildingId: string): Promise<Floor[]> {
    return Array.from(this.floors.values())
      .filter(floor => floor.buildingId === buildingId)
      .sort((a, b) => a.floorNumber - b.floorNumber);
  }

  async getFloor(id: string): Promise<Floor | undefined> {
    return this.floors.get(id);
  }

  async createFloor(insertFloor: InsertFloor): Promise<Floor> {
    const id = randomUUID();
    const floor: Floor = { ...insertFloor, id };
    this.floors.set(id, floor);
    return floor;
  }

  async getElementsByBuilding(buildingId: string): Promise<IfcElement[]> {
    return Array.from(this.ifcElements.values())
      .filter(element => element.buildingId === buildingId);
  }

  async getElementsByFloor(floorId: string): Promise<IfcElement[]> {
    return Array.from(this.ifcElements.values())
      .filter(element => element.floorId === floorId);
  }

  async getElement(id: string): Promise<IfcElement | undefined> {
    return this.ifcElements.get(id);
  }

  async getElementByExpressId(buildingId: string, expressId: number): Promise<IfcElement | undefined> {
    return Array.from(this.ifcElements.values()).find(
      element => element.buildingId === buildingId && element.expressId === expressId
    );
  }

  async createElements(insertElements: InsertIfcElement[]): Promise<IfcElement[]> {
    const elements: IfcElement[] = [];
    for (const insertElement of insertElements) {
      const id = randomUUID();
      const element: IfcElement = { ...insertElement, id };
      this.ifcElements.set(id, element);
      elements.push(element);
    }
    return elements;
  }

  async getBuildingData(buildingId: string): Promise<BuildingData | undefined> {
    const building = await this.getBuilding(buildingId);
    if (!building) return undefined;

    const floors = await this.getFloorsByBuilding(buildingId);
    const floorInfos: FloorInfo[] = floors.map(f => ({
      id: f.id,
      floorNumber: f.floorNumber,
      floorName: f.floorName,
      elevation: f.elevation,
    }));

    return {
      id: building.id,
      name: building.name,
      latitude: building.latitude,
      longitude: building.longitude,
      floors: floorInfos,
      ifcFileUrl: building.ifcFileUrl,
    };
  }
}

export const storage = new MemStorage();
