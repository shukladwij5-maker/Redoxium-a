import { SceneManager } from './scene';
import { AnimationController } from './animation';

// Initialize the application with error handling
const init = () => {
    try {
        console.log('--- Initializing 3D Redox Explainer (Academic V2) ---');
        
        const sm = new SceneManager();
        const ac = new AnimationController(sm);
        
        // Initial setup
        ac.setupInitialState();

        const nextBtn = document.getElementById('next-btn');
        
        if (nextBtn) {
            console.log('Button found in DOM. Attaching listener...');
            
            // Standard click
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                console.log('CLICK DETECTED: Next Step Button');
                ac.nextStep();
            });

            // Touch events for mobile
            nextBtn.addEventListener('touchstart', (e) => {
                console.log('TOUCH DETECTED: Next Step Button');
            });
        } else {
            console.error('CRITICAL ERROR: Button "#next-btn" not found in DOM!');
        }

        // Global key listener
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowRight') {
                console.log('KEY DETECTED:', e.code);
                ac.nextStep();
            }
        });

        console.log('Explainer state: Ready');
    } catch (error) {
        console.error('INITIALIZATION FAILED:', error);
    }
};

// Start when DOM is ready
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
} else {
    window.addEventListener('DOMContentLoaded', init);
}
