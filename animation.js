import { gsap } from 'gsap';
import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { AtomFactory } from './atoms';

export class AnimationController {
    constructor(sceneManager) {
        this.sm = sceneManager;
        this.currentStep = 0;
        this.isAnimating = false;
        
        // Scene entities
        this.cuoNodes = []; 
        this.h2Molecules = []; 
        this.electrons = [];
        this.labels = [];

        this.steps = [
            {
                title: "Laboratory Setup",
                description: "Behold the reduction of Copper(II) Oxide. We have a black solid CuO lattice and Hydrogen gas.",
                action: () => this.setupInitialState()
            },
            {
                title: "Atomic Structure",
                description: "Zooming in: The CuO crystal contains <b>Cu²⁺</b> and <b>O²⁻</b> ions. H₂ molecules are neutral (<b>H⁰</b>).",
                action: () => this.highlightCharges()
            },
            {
                title: "Activation",
                description: "As thermal energy increases, Hydrogen molecules collide with the oxide lattice surface.",
                action: () => this.animateApproach()
            },
            {
                title: "Redox Interaction",
                description: "<b>Realistic Electron Transfer:</b> Electrons migrate from H atoms to Cu²⁺ ions. H is oxidized; Cu is reduced.",
                action: () => this.visualizeElectronFlow()
            },
            {
                title: "Molecular Recombination",
                description: "O-Cu bonds break. Oxygen preferentially bonds with Hydrogen, forming stable Water (H₂O) molecules.",
                action: () => this.recombineAtoms()
            },
            {
                title: "Reaction Products",
                description: "Synthesis complete. We are left with pure metallic Copper (Cu) and Water vapor (H₂O).",
                action: () => this.showFinalProducts()
            }
        ];
    }

    async nextStep() {
        if (this.isAnimating) return;
        
        this.currentStep++;
        if (this.currentStep >= this.steps.length) {
            this.currentStep = 0;
        }
        
        this.updateUI();
        await this.steps[this.currentStep].action();
    }

    updateUI() {
        const info = this.steps[this.currentStep];
        const infoEl = document.getElementById('step-info');
        const nextBtn = document.getElementById('next-btn');

        infoEl.classList.remove('fade-in');
        void infoEl.offsetWidth; 
        infoEl.innerHTML = `
            <p class="step-description">${info.description}</p>
            <div class="formula-container"><span class="formula">${this.getFormula(this.currentStep)}</span></div>
        `;
        infoEl.classList.add('fade-in');
        
        document.querySelector('h1').innerText = info.title;
        nextBtn.querySelector('span').innerText = 
            this.currentStep === this.steps.length - 1 ? "Replay Simulation" : "Next Step";
        
        nextBtn.disabled = true;
    }

    finishAnimation() {
        this.isAnimating = false;
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) nextBtn.disabled = false;
    }

    // Camera sync helper for OrbitControls
    updateCamera(params) {
        // When animating camera with GSAP, we must update the controls target
        gsap.to(this.sm.camera.position, params);
        if (params.target) {
            gsap.to(this.sm.controls.target, {
                x: params.target.x,
                y: params.target.y,
                z: params.target.z,
                duration: params.duration || 1
            });
        }
    }

    getFormula(step) {
        if (step < 4) return "CuO + H₂";
        if (step === 4) return "Cu...O...H₂";
        return "Cu + H₂O";
    }

    createLabel(text, object, offset = 1.2) {
        const div = document.createElement('div');
        div.className = 'atom-label';
        div.innerHTML = text;
        div.style.opacity = '0';
        
        const label = new CSS2DObject(div);
        label.position.set(0, offset, 0);
        object.add(label);
        
        gsap.to(div, { opacity: 1, duration: 1, delay: 0.5 });
        return label;
    }

    updateLabel(label, text) {
        if (label && label.element) {
            label.element.innerHTML = text;
            gsap.fromTo(label.element, { scale: 1.2 }, { scale: 1, duration: 0.5 });
        }
    }

    clearScene() {
        console.log("Cleaning up scene...");
        
        // Remove entities and their labels
        this.cuoNodes.forEach(node => {
            if (node.cuLabel) node.cu.remove(node.cuLabel);
            if (node.oLabel) node.o.remove(node.oLabel);
            this.sm.removeFromScene(node.cu);
            this.sm.removeFromScene(node.o);
        });
        
        this.h2Molecules.forEach(mol => {
            if (mol.h1Label) mol.h1.remove(mol.h1Label);
            if (mol.h2Label) mol.h2.remove(mol.h2Label);
            this.sm.removeFromScene(mol.h1);
            this.sm.removeFromScene(mol.h2);
        });

        this.electrons.forEach(e => this.sm.removeFromScene(e));
        
        this.cuoNodes = [];
        this.h2Molecules = [];
        this.electrons = [];
        
        // Final nuke of any orphaned labels in the scene objects
        this.sm.scene.traverse((child) => {
            if (child instanceof CSS2DObject) {
                if (child.parent) child.parent.remove(child);
            }
        });
    }

    setupInitialState() {
        this.isAnimating = true;
        this.clearScene();

        // Create a 3x3 Lattice Cluster
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                const cu = AtomFactory.createCopper(true);
                const o = AtomFactory.createOxygen();
                const x = -3 - (i * 2.2);
                const y = (j * 2.2) - 1;
                
                cu.position.set(x, y, 0);
                o.position.set(x + 1.2, y, 0);
                
                this.sm.addToScene(cu);
                this.sm.addToScene(o);
                
                const cuLabel = this.createLabel('Cu', cu);
                const oLabel = this.createLabel('O', o);
                
                this.cuoNodes.push({ cu, o, cuLabel, oLabel });
            }
        }

        // Create H2
        for (let i = 0; i < 3; i++) {
            const h1 = AtomFactory.createHydrogen();
            const h2 = AtomFactory.createHydrogen();
            const x = 4 + Math.random() * 4;
            const y = (Math.random() - 0.5) * 6;
            const z = (Math.random() - 0.5) * 4;

            h1.position.set(x, y, z);
            h2.position.set(x + 0.6, y - 0.2, z);
            
            this.sm.addToScene(h1);
            this.sm.addToScene(h2);
            
            const h1Label = this.createLabel('H', h1, 0.6);
            const h2Label = this.createLabel('H', h2, 0.6);
            
            this.h2Molecules.push({ h1, h2, h1Label, h2Label });
        }

        this.updateCamera({ x: 0, y: 3, z: 12, target: {x: 0, y: 0, z: 0}, duration: 1.5, ease: "power2.inOut" });
        gsap.delayedCall(1.6, () => this.finishAnimation());
    }

    highlightCharges() {
        this.isAnimating = true;
        this.updateCamera({ x: -2, y: 1, z: 6, target: {x: -2, y: 0, z: 0}, duration: 2, ease: "power2.inOut" });
        
        this.cuoNodes.forEach(node => {
            this.updateLabel(node.cuLabel, 'Cu<sup>2+</sup>');
            this.updateLabel(node.oLabel, 'O<sup>2-</sup>');
            gsap.to(node.cu.material, { emissiveIntensity: 0.5, duration: 1, repeat: 1, yoyo: true });
        });

        this.h2Molecules.forEach(mol => {
            this.updateLabel(mol.h1Label, 'H<sup>0</sup>');
            this.updateLabel(mol.h2Label, 'H<sup>0</sup>');
        });

        gsap.delayedCall(2.1, () => this.finishAnimation());
    }

    animateApproach() {
        this.isAnimating = true;
        const tl = gsap.timeline({ onComplete: () => this.finishAnimation() });

        this.h2Molecules.forEach((mol, i) => {
            const target = this.cuoNodes[i % this.cuoNodes.length];
            tl.to([mol.h1.position, mol.h2.position], {
                x: target.o.position.x + 1.5,
                y: target.o.position.y + (i % 2 === 0 ? 0.5 : -0.5),
                z: 0,
                duration: 2.5,
                ease: "power2.inOut"
            }, 0);
        });

        this.updateCamera({ x: 0, y: 2, z: 10, target: {x: 0, y: 0, z: 0}, duration: 2.5 });
    }

    visualizeElectronFlow() {
        this.isAnimating = true;
        const tl = gsap.timeline({ onComplete: () => this.finishAnimation() });

        this.h2Molecules.forEach((mol, i) => {
            const target = this.cuoNodes[i % this.cuoNodes.length];
            this.updateLabel(mol.h1Label, 'H<sup>+</sup>');
            this.updateLabel(mol.h2Label, 'H<sup>+</sup>');

            [mol.h1, mol.h2].forEach((h, j) => {
                const e = AtomFactory.createElectron();
                e.position.copy(h.position);
                this.sm.addToScene(e);
                this.electrons.push(e);

                tl.to(e.position, {
                    x: target.cu.position.x,
                    y: target.cu.position.y,
                    z: target.cu.position.z,
                    duration: 1.2,
                    delay: i * 0.3 + j * 0.1,
                    ease: "power1.in",
                    onComplete: () => {
                        this.sm.removeFromScene(e);
                        if (j === 1) {
                            this.updateLabel(target.cuLabel, 'Cu<sup>0</sup>');
                            gsap.to(target.cu.material.color, { r: 0.72, g: 0.45, b: 0.2, duration: 1 });
                            gsap.to(target.cu.material, { roughness: 0.2, metalness: 1.0, duration: 1 });
                        }
                    }
                }, 0);
            });
        });
    }

    recombineAtoms() {
        this.isAnimating = true;
        const tl = gsap.timeline({ onComplete: () => this.finishAnimation() });

        this.h2Molecules.forEach((mol, i) => {
            const targetNode = this.cuoNodes[i % this.cuoNodes.length];
            tl.to(targetNode.o.position, {
                x: mol.h1.position.x + 0.3,
                y: mol.h1.position.y - 0.4,
                z: mol.h1.position.z,
                duration: 2,
                ease: "back.out(1.7)"
            }, 0);

            tl.to(mol.h1.position, { x: "+=0.3", y: "+=0.3", duration: 2 }, 0);
            tl.to(mol.h2.position, { x: "-=0.3", y: "+=0.3", duration: 2 }, 0);
            this.updateLabel(targetNode.oLabel, 'O');
        });

        this.updateCamera({ z: 12, duration: 2 });
    }

    showFinalProducts() {
        this.isAnimating = true;
        const tl = gsap.timeline({ onComplete: () => this.finishAnimation() });

        this.cuoNodes.forEach((node, i) => {
            tl.to(node.cu.position, { x: -6, y: i * 1.5 - 1, z: 0, duration: 2 }, 0);
        });

        this.h2Molecules.forEach((mol, i) => {
            const targetNode = this.cuoNodes[i % this.cuoNodes.length];
            tl.to([mol.h1.position, mol.h2.position, targetNode.o.position], {
                x: "+=8",
                y: (i - 1) * 2,
                duration: 3,
                ease: "power1.in"
            }, 0);
        });
        
        this.updateCamera({ x: -3, z: 15, duration: 3 });
    }
}
