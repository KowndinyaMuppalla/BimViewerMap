import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

interface IFCModelProps {
  selectedFloorId?: string;
  onElementSelect?: (expressId: number) => void;
}

export function IFCModel({ selectedFloorId, onElementSelect }: IFCModelProps) {
  const { scene, camera, raycaster, gl } = useThree();
  const modelGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const group = new THREE.Group();
    
    const buildingMaterial = new THREE.MeshStandardMaterial({
      color: '#4a5568',
      roughness: 0.7,
      metalness: 0.3,
    });

    const wallGeometry = new THREE.BoxGeometry(8, 20, 0.3);
    const wall1 = new THREE.Mesh(wallGeometry, buildingMaterial.clone());
    wall1.position.set(0, 10, -3);
    wall1.castShadow = true;
    wall1.userData.expressID = 12345;
    wall1.userData.type = 'IfcWall';
    wall1.userData.floorNumber = 0;
    
    const wall2 = new THREE.Mesh(wallGeometry, buildingMaterial.clone());
    wall2.position.set(0, 10, 3);
    wall2.castShadow = true;
    wall2.userData.expressID = 12346;
    wall2.userData.type = 'IfcWall';
    wall2.userData.floorNumber = 0;

    const wallGeometryLong = new THREE.BoxGeometry(0.3, 20, 6);
    const wall3 = new THREE.Mesh(wallGeometryLong, buildingMaterial.clone());
    wall3.position.set(-4, 10, 0);
    wall3.castShadow = true;
    wall3.userData.expressID = 12347;
    wall3.userData.type = 'IfcWall';
    wall3.userData.floorNumber = 0;

    const wall4 = new THREE.Mesh(wallGeometryLong, buildingMaterial.clone());
    wall4.position.set(4, 10, 0);
    wall4.castShadow = true;
    wall4.userData.expressID = 12348;
    wall4.userData.type = 'IfcWall';
    wall4.userData.floorNumber = 0;

    const slabGeometry = new THREE.BoxGeometry(8, 0.2, 6);
    const slab = new THREE.Mesh(slabGeometry, buildingMaterial.clone());
    slab.position.set(0, 0.1, 0);
    slab.userData.expressID = 12346;
    slab.userData.type = 'IfcSlab';
    slab.userData.floorNumber = 0;

    group.add(wall1, wall2, wall3, wall4, slab);
    scene.add(group);
    modelGroupRef.current = group;

    return () => {
      if (modelGroupRef.current) {
        scene.remove(modelGroupRef.current);
      }
    };
  }, [scene]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!modelGroupRef.current || !onElementSelect) return;

      const rect = gl.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(modelGroupRef.current.children, true);

      if (intersects.length > 0) {
        const intersected = intersects[0].object;
        const expressId = intersected.userData.expressID;
        if (expressId !== undefined) {
          onElementSelect(expressId);
          
          modelGroupRef.current.children.forEach((child) => {
            if (child instanceof THREE.Mesh) {
              const mat = child.material as THREE.MeshStandardMaterial;
              if (child.userData.expressID === expressId) {
                mat.emissive.setHex(0x3b82f6);
                mat.emissiveIntensity = 0.3;
              } else {
                mat.emissive.setHex(0x000000);
                mat.emissiveIntensity = 0;
              }
            }
          });
        }
      }
    };

    gl.domElement.addEventListener('click', handleClick);
    return () => {
      gl.domElement.removeEventListener('click', handleClick);
    };
  }, [camera, raycaster, gl, onElementSelect]);

  useEffect(() => {
    if (!modelGroupRef.current) return;

    modelGroupRef.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        const material = child.material as THREE.MeshStandardMaterial;
        const elementFloorNumber = child.userData.floorNumber;
        
        if (selectedFloorId === 'all' || !selectedFloorId) {
          material.opacity = 1.0;
          material.transparent = false;
          material.visible = true;
        } else {
          material.visible = false;
          material.opacity = 0.1;
          material.transparent = true;
        }
      }
    });
  }, [selectedFloorId]);

  return null;
}
