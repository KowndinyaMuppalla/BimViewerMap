import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBuildingSchema, insertFloorSchema, insertIfcElementSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/buildings", async (req, res) => {
    try {
      const buildings = await storage.getAllBuildings();
      const buildingsData = await Promise.all(
        buildings.map(b => storage.getBuildingData(b.id))
      );
      res.json(buildingsData.filter(Boolean));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch buildings" });
    }
  });

  app.get("/api/buildings/:id", async (req, res) => {
    try {
      const buildingData = await storage.getBuildingData(req.params.id);
      if (!buildingData) {
        return res.status(404).json({ error: "Building not found" });
      }
      res.json(buildingData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch building" });
    }
  });

  app.post("/api/buildings", async (req, res) => {
    try {
      const validatedData = insertBuildingSchema.parse(req.body);
      const building = await storage.createBuilding(validatedData);
      res.status(201).json(building);
    } catch (error) {
      res.status(400).json({ error: "Invalid building data" });
    }
  });

  app.patch("/api/buildings/:id", async (req, res) => {
    try {
      const building = await storage.updateBuilding(req.params.id, req.body);
      if (!building) {
        return res.status(404).json({ error: "Building not found" });
      }
      res.json(building);
    } catch (error) {
      res.status(500).json({ error: "Failed to update building" });
    }
  });

  app.get("/api/buildings/:buildingId/floors", async (req, res) => {
    try {
      const floors = await storage.getFloorsByBuilding(req.params.buildingId);
      res.json(floors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch floors" });
    }
  });

  app.post("/api/floors", async (req, res) => {
    try {
      const validatedData = insertFloorSchema.parse(req.body);
      const floor = await storage.createFloor(validatedData);
      res.status(201).json(floor);
    } catch (error) {
      res.status(400).json({ error: "Invalid floor data" });
    }
  });

  app.get("/api/buildings/:buildingId/elements", async (req, res) => {
    try {
      const elements = await storage.getElementsByBuilding(req.params.buildingId);
      res.json(elements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch elements" });
    }
  });

  app.get("/api/floors/:floorId/elements", async (req, res) => {
    try {
      const elements = await storage.getElementsByFloor(req.params.floorId);
      res.json(elements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch elements" });
    }
  });

  app.get("/api/buildings/:buildingId/elements/:expressId", async (req, res) => {
    try {
      const expressId = parseInt(req.params.expressId);
      if (isNaN(expressId)) {
        return res.status(400).json({ error: "Invalid express ID" });
      }
      const element = await storage.getElementByExpressId(req.params.buildingId, expressId);
      if (!element) {
        return res.status(404).json({ error: "Element not found" });
      }
      res.json(element);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch element" });
    }
  });

  app.post("/api/elements", async (req, res) => {
    try {
      const elementsData = Array.isArray(req.body) ? req.body : [req.body];
      const validatedElements = elementsData.map(el => insertIfcElementSchema.parse(el));
      const elements = await storage.createElements(validatedElements);
      res.status(201).json(elements);
    } catch (error) {
      res.status(400).json({ error: "Invalid element data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
