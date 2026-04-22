import * as THREE from 'three';

export class AtomFactory {
    static createCopper(oxide = false) {
        const geometry = new THREE.SphereGeometry(1, 64, 64);
        // CuO is typically black/dark-grey crystalline
        // Cu is metallic pinkish-orange
        const material = new THREE.MeshStandardMaterial({
            color: oxide ? 0x222222 : 0xb87333,
            roughness: oxide ? 0.8 : 0.2,
            metalness: oxide ? 0.1 : 1.0,
            emissive: oxide ? 0x000000 : 0x3d2b1f,
            emissiveIntensity: 0.1
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'Cu', state: oxide ? 'ion' : 'metal' };
        return mesh;
    }

    static createOxygen() {
        // Oxygen is Red in CPK
        const geometry = new THREE.SphereGeometry(0.7, 64, 64);
        const material = new THREE.MeshStandardMaterial({
            color: 0xee3333,
            roughness: 0.4,
            metalness: 0.05
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'O' };
        return mesh;
    }

    static createHydrogen() {
        // Hydrogen is White/Light Grey in CPK
        const geometry = new THREE.SphereGeometry(0.4, 32, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0xeeeeee,
            roughness: 0.3,
            metalness: 0
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'H' };
        return mesh;
    }

    static createElectron() {
        const geometry = new THREE.SphereGeometry(0.08, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: 0x4e9fff });
        const mesh = new THREE.Mesh(geometry, material);
        
        // Realistic energy halo
        const glowGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x4e9fff, 
            transparent: true, 
            opacity: 0.3 
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        return mesh;
    }
}
