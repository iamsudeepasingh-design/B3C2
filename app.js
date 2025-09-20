// SUTE Framework Presentation JavaScript

class SutePresentation {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 12;
        this.slides = document.querySelectorAll('.slide');
        this.indicators = document.querySelectorAll('.indicator');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        
        this.init();
    }

    init() {
        // Ensure we have the correct number of slides
        this.totalSlides = this.slides.length;
        console.log(`Initialized presentation with ${this.totalSlides} slides`);
        
        this.bindEvents();
        this.updateSlide();
        this.updateNavigationButtons();
        
        // Add smooth entrance animation for the first slide
        setTimeout(() => {
            document.body.classList.add('presentation-loaded');
        }, 100);
    }

    bindEvents() {
        // Navigation button events with better error handling
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Previous button clicked');
                this.previousSlide();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Next button clicked');
                this.nextSlide();
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeydown(e));

        // Slide indicator events with better handling
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`Indicator ${index} clicked`);
                this.goToSlide(index);
            });
            
            // Add keyboard support for indicators
            indicator.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    console.log(`Indicator ${index} activated via keyboard`);
                    this.goToSlide(index);
                }
            });
            
            // Make indicators focusable and accessible
            indicator.setAttribute('tabindex', '0');
            indicator.setAttribute('role', 'button');
            indicator.setAttribute('aria-label', `Go to slide ${index + 1}`);
        });

        // Touch/swipe support for mobile
        this.addTouchSupport();

        // Prevent context menu on navigation buttons
        if (this.prevBtn) this.prevBtn.addEventListener('contextmenu', (e) => e.preventDefault());
        if (this.nextBtn) this.nextBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    handleKeydown(e) {
        // Don't interfere with form elements or when modifier keys are pressed
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.ctrlKey || e.altKey || e.metaKey) {
            return;
        }

        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
            case 'PageUp':
                e.preventDefault();
                this.previousSlide();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
            case 'PageDown':
            case ' ': // Spacebar
                e.preventDefault();
                this.nextSlide();
                break;
            case 'Home':
                e.preventDefault();
                this.goToSlide(0);
                break;
            case 'End':
                e.preventDefault();
                this.goToSlide(this.totalSlides - 1);
                break;
            case 'Escape':
                // Optional: Add fullscreen exit or other escape functionality
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
                break;
            // Number keys for direct slide navigation
            case '1':
            case '2':
            case '3':
            case '4':
            case '5':
            case '6':
            case '7':
            case '8':
            case '9':
                e.preventDefault();
                const slideNum = parseInt(e.key) - 1;
                if (slideNum < this.totalSlides) {
                    this.goToSlide(slideNum);
                }
                break;
        }
    }

    addTouchSupport() {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;
        let startTime = 0;

        const slidesContainer = document.querySelector('.slides-container');
        if (!slidesContainer) return;

        slidesContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        }, { passive: true });

        slidesContainer.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            this.handleSwipe();
        }, { passive: true });

        const handleSwipe = () => {
            const deltaX = startX - endX;
            const deltaY = startY - endY;
            const deltaTime = Date.now() - startTime;
            const minSwipeDistance = 50;
            const maxSwipeTime = 500;

            // Only process swipes that are fast enough and long enough
            if (deltaTime > maxSwipeTime) return;

            // Check if horizontal swipe is more significant than vertical
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
                if (deltaX > 0) {
                    this.nextSlide(); // Swipe left -> next slide
                } else {
                    this.previousSlide(); // Swipe right -> previous slide
                }
            }
        };

        this.handleSwipe = handleSwipe;
    }

    nextSlide() {
        console.log(`Current slide: ${this.currentSlide}, Total slides: ${this.totalSlides}`);
        if (this.currentSlide < this.totalSlides - 1) {
            this.currentSlide++;
            console.log(`Moving to slide ${this.currentSlide}`);
            this.updateSlide();
            this.updateNavigationButtons();
            this.announceSlideChange();
        } else {
            console.log('Already at last slide');
        }
    }

    previousSlide() {
        console.log(`Current slide: ${this.currentSlide}`);
        if (this.currentSlide > 0) {
            this.currentSlide--;
            console.log(`Moving to slide ${this.currentSlide}`);
            this.updateSlide();
            this.updateNavigationButtons();
            this.announceSlideChange();
        } else {
            console.log('Already at first slide');
        }
    }

    goToSlide(slideIndex) {
        console.log(`Requested slide: ${slideIndex}, Current: ${this.currentSlide}`);
        if (slideIndex >= 0 && slideIndex < this.totalSlides && slideIndex !== this.currentSlide) {
            this.currentSlide = slideIndex;
            console.log(`Jumping to slide ${this.currentSlide}`);
            this.updateSlide();
            this.updateNavigationButtons();
            this.announceSlideChange();
        }
    }

    updateSlide() {
        console.log(`Updating to slide ${this.currentSlide}`);
        
        // Remove active class from all slides and indicators
        this.slides.forEach((slide, index) => {
            if (slide) {
                slide.classList.remove('active');
                slide.setAttribute('aria-hidden', 'true');
                
                // Add transition classes for smoother animations
                if (index < this.currentSlide) {
                    slide.classList.add('slide-prev');
                    slide.classList.remove('slide-next');
                } else if (index > this.currentSlide) {
                    slide.classList.add('slide-next');
                    slide.classList.remove('slide-prev');
                } else {
                    slide.classList.remove('slide-prev', 'slide-next');
                }
            }
        });
        
        this.indicators.forEach((indicator, index) => {
            if (indicator) {
                indicator.classList.remove('active');
                indicator.setAttribute('aria-pressed', 'false');
            }
        });

        // Add active class to current slide and indicator
        if (this.slides[this.currentSlide]) {
            this.slides[this.currentSlide].classList.add('active');
            this.slides[this.currentSlide].setAttribute('aria-hidden', 'false');
            console.log(`Activated slide ${this.currentSlide}`);
        }
        
        if (this.indicators[this.currentSlide]) {
            this.indicators[this.currentSlide].classList.add('active');
            this.indicators[this.currentSlide].setAttribute('aria-pressed', 'true');
            console.log(`Activated indicator ${this.currentSlide}`);
        }

        // Trigger any slide-specific initialization with a longer delay
        setTimeout(() => {
            this.initSlideContent();
        }, 200);
    }

    initSlideContent() {
        const currentSlideElement = this.slides[this.currentSlide];
        if (!currentSlideElement) return;
        
        const slideId = currentSlideElement.id;
        console.log(`Initializing content for ${slideId}`);

        // Add slide-specific initialization based on slide ID
        switch(slideId) {
            case 'slide-0':
                this.animateTitleSlide();
                break;
            case 'slide-1':
                this.animateFrameworkDefinition();
                break;
            case 'slide-2':
                this.animateSystemTouchpoints();
                break;
            case 'slide-3':
            case 'slide-4':
                this.animateUserPersonas();
                break;
            case 'slide-5':
                this.animateOperators();
                break;
            case 'slide-6':
            case 'slide-7':
                this.animateTasks();
                break;
            case 'slide-8':
            case 'slide-9':
                this.animateEnvironment();
                break;
            case 'slide-10':
                this.animateIntegration();
                break;
            case 'slide-11':
                this.animateRecommendations();
                break;
        }
    }

    animateTitleSlide() {
        const letters = document.querySelectorAll('#slide-0 .letter');
        letters.forEach((letter, index) => {
            setTimeout(() => {
                letter.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    letter.style.transform = 'scale(1)';
                }, 200);
            }, index * 150);
        });
    }

    animateFrameworkDefinition() {
        const components = document.querySelectorAll('#slide-1 .component');
        const callout = document.querySelector('#slide-1 .case-study-callout');
        
        if (callout) {
            setTimeout(() => {
                callout.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    callout.style.transform = 'scale(1)';
                }, 300);
            }, 100);
        }
        
        components.forEach((component, index) => {
            setTimeout(() => {
                component.style.transform = 'translateY(-8px)';
                setTimeout(() => {
                    component.style.transform = 'translateY(0)';
                }, 300);
            }, (index + 1) * 200);
        });
    }

    animateSystemTouchpoints() {
        const touchpoints = document.querySelectorAll('#slide-2 .touchpoint-item');
        touchpoints.forEach((touchpoint, index) => {
            setTimeout(() => {
                touchpoint.style.transform = 'translateY(-4px)';
                setTimeout(() => {
                    touchpoint.style.transform = 'translateY(0)';
                }, 250);
            }, index * 100);
        });
    }

    animateUserPersonas() {
        const personas = document.querySelectorAll(`#slide-${this.currentSlide} .persona-card, #slide-${this.currentSlide} .user-item`);
        personas.forEach((persona, index) => {
            setTimeout(() => {
                persona.style.transform = 'scale(1.02)';
                setTimeout(() => {
                    persona.style.transform = 'scale(1)';
                }, 200);
            }, index * 120);
        });
    }

    animateOperators() {
        const operators = document.querySelectorAll('#slide-5 .operator-card');
        operators.forEach((operator, index) => {
            setTimeout(() => {
                operator.style.transform = 'translateY(-6px)';
                setTimeout(() => {
                    operator.style.transform = 'translateY(0)';
                }, 300);
            }, index * 150);
        });
    }

    animateTasks() {
        const tasks = document.querySelectorAll(`#slide-${this.currentSlide} .task-item, #slide-${this.currentSlide} .admin-task-item`);
        tasks.forEach((task, index) => {
            setTimeout(() => {
                task.style.transform = 'translateY(-3px)';
                setTimeout(() => {
                    task.style.transform = 'translateY(0)';
                }, 200);
            }, index * 80);
        });
    }

    animateEnvironment() {
        const envItems = document.querySelectorAll(`#slide-${this.currentSlide} .environment-item, #slide-${this.currentSlide} .systemic-item`);
        envItems.forEach((item, index) => {
            setTimeout(() => {
                item.style.transform = 'scale(1.02)';
                setTimeout(() => {
                    item.style.transform = 'scale(1)';
                }, 250);
            }, index * 100);
        });
    }

    animateIntegration() {
        const hub = document.querySelector('#slide-10 .integration-hub');
        const components = document.querySelectorAll('#slide-10 .integration-component');
        
        if (hub) {
            setTimeout(() => {
                hub.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    hub.style.transform = 'scale(1)';
                }, 400);
            }, 200);
        }
        
        components.forEach((component, index) => {
            setTimeout(() => {
                component.style.transform = 'translateY(-6px)';
                setTimeout(() => {
                    component.style.transform = 'translateY(0)';
                }, 300);
            }, 600 + (index * 150));
        });
    }

    animateRecommendations() {
        const sections = document.querySelectorAll('#slide-11 .recommendation-section');
        const roadmap = document.querySelector('#slide-11 .implementation-roadmap');
        
        sections.forEach((section, index) => {
            setTimeout(() => {
                section.style.transform = 'translateY(-4px)';
                setTimeout(() => {
                    section.style.transform = 'translateY(0)';
                }, 250);
            }, index * 120);
        });
        
        if (roadmap) {
            setTimeout(() => {
                roadmap.style.transform = 'scale(1.02)';
                setTimeout(() => {
                    roadmap.style.transform = 'scale(1)';
                }, 300);
            }, 800);
        }
    }

    updateNavigationButtons() {
        if (!this.prevBtn || !this.nextBtn) return;
        
        // Update previous button
        const isPrevDisabled = this.currentSlide === 0;
        const isNextDisabled = this.currentSlide === this.totalSlides - 1;
        
        this.prevBtn.disabled = isPrevDisabled;
        this.nextBtn.disabled = isNextDisabled;

        // Update button styling and accessibility
        if (isPrevDisabled) {
            this.prevBtn.style.opacity = '0.3';
            this.prevBtn.style.cursor = 'not-allowed';
            this.prevBtn.setAttribute('aria-disabled', 'true');
        } else {
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.cursor = 'pointer';
            this.prevBtn.setAttribute('aria-disabled', 'false');
        }

        if (isNextDisabled) {
            this.nextBtn.style.opacity = '0.3';
            this.nextBtn.style.cursor = 'not-allowed';
            this.nextBtn.setAttribute('aria-disabled', 'true');
        } else {
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.cursor = 'pointer';
            this.nextBtn.setAttribute('aria-disabled', 'false');
        }

        // Update button ARIA labels
        this.prevBtn.setAttribute('aria-label', 
            isPrevDisabled ? 'Previous slide (disabled)' : `Previous slide (${this.currentSlide})`
        );
        this.nextBtn.setAttribute('aria-label', 
            isNextDisabled ? 'Next slide (disabled)' : `Next slide (${this.currentSlide + 2})`
        );
        
        console.log(`Navigation updated: prev disabled=${isPrevDisabled}, next disabled=${isNextDisabled}`);
    }

    announceSlideChange() {
        // Create or update live region for screen readers
        let liveRegion = document.getElementById('slide-announcement');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'slide-announcement';
            liveRegion.className = 'sr-only';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            document.body.appendChild(liveRegion);
        }

        // Get slide title from various possible elements
        const currentSlideElement = this.slides[this.currentSlide];
        const slideTitle = currentSlideElement.querySelector('.slide-title, .title-main');
        const title = slideTitle ? slideTitle.textContent.trim() : `Slide ${this.currentSlide + 1}`;
        
        liveRegion.textContent = `${title}. Slide ${this.currentSlide + 1} of ${this.totalSlides}`;
    }

    // Public methods for external control
    getCurrentSlide() {
        return this.currentSlide;
    }

    getTotalSlides() {
        return this.totalSlides;
    }

    getSlideProgress() {
        return {
            current: this.currentSlide + 1,
            total: this.totalSlides,
            percentage: Math.round(((this.currentSlide + 1) / this.totalSlides) * 100)
        };
    }

    // Presentation control methods
    startPresentation() {
        this.goToSlide(0);
        
        // Request fullscreen if supported
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Fullscreen request failed:', err);
            });
        }
    }

    endPresentation() {
        // Exit fullscreen if active
        if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen();
        }
        
        // Go to last slide or first slide
        this.goToSlide(this.totalSlides - 1);
    }

    // Auto-advance functionality (optional)
    startAutoAdvance(intervalMs = 15000) {
        this.stopAutoAdvance(); // Stop any existing auto-advance
        
        this.autoAdvanceInterval = setInterval(() => {
            if (this.currentSlide < this.totalSlides - 1) {
                this.nextSlide();
            } else {
                this.stopAutoAdvance(); // Stop when reaching the end
            }
        }, intervalMs);
        
        console.log('Auto-advance started with', intervalMs, 'ms interval');
    }

    stopAutoAdvance() {
        if (this.autoAdvanceInterval) {
            clearInterval(this.autoAdvanceInterval);
            this.autoAdvanceInterval = null;
            console.log('Auto-advance stopped');
        }
    }

    // Utility methods
    isFirstSlide() {
        return this.currentSlide === 0;
    }

    isLastSlide() {
        return this.currentSlide === this.totalSlides - 1;
    }

    // Export presentation data (for potential reporting or analytics)
    getSlideData() {
        return {
            currentSlide: this.currentSlide,
            totalSlides: this.totalSlides,
            slideTitles: Array.from(this.slides).map(slide => {
                const titleElement = slide.querySelector('.slide-title, .title-main');
                return titleElement ? titleElement.textContent.trim() : `Slide ${Array.from(this.slides).indexOf(slide) + 1}`;
            }),
            timestamp: new Date().toISOString()
        };
    }
}

// Utility function to add presentation controls for external use
function addPresentationControls() {
    // Add keyboard shortcuts help
    const helpText = document.createElement('div');
    helpText.className = 'sr-only';
    helpText.innerHTML = `
        <p>Keyboard shortcuts: Arrow keys or spacebar to navigate, Home/End for first/last slide, 1-9 for direct slide access, Escape to exit fullscreen</p>
    `;
    document.body.appendChild(helpText);
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing presentation...');
    
    // Small delay to ensure all elements are rendered
    setTimeout(() => {
        // Initialize the presentation
        window.sutePresentation = new SutePresentation();
        console.log('Presentation initialized:', window.sutePresentation);
        
        // Add presentation controls
        addPresentationControls();
    }, 100);
    
    // Add global error handling
    window.addEventListener('error', (e) => {
        console.error('Presentation error:', e.error);
        // Optionally show user-friendly error message
    });
    
    // Handle visibility change (pause/resume auto-advance if implemented)
    document.addEventListener('visibilitychange', () => {
        if (window.sutePresentation) {
            if (document.hidden) {
                window.sutePresentation.stopAutoAdvance();
            }
            // Note: We don't auto-resume to avoid unexpected behavior
        }
    });
    
    // Handle fullscreen changes
    document.addEventListener('fullscreenchange', () => {
        const isFullscreen = !!document.fullscreenElement;
        console.log('Fullscreen mode:', isFullscreen);
        // Optionally add visual indicators or adjust layout
    });
    
    // Add resize handler for responsive adjustments
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Re-initialize slide content if needed after resize
            if (window.sutePresentation) {
                window.sutePresentation.initSlideContent();
            }
        }, 250);
    });
});

// Export for potential external use (if running in a module environment)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SutePresentation;
}

// Global functions for external control (useful for debugging or external integrations)
window.presentationControls = {
    next: () => window.sutePresentation && window.sutePresentation.nextSlide(),
    prev: () => window.sutePresentation && window.sutePresentation.previousSlide(),
    goTo: (slide) => window.sutePresentation && window.sutePresentation.goToSlide(slide),
    getProgress: () => window.sutePresentation && window.sutePresentation.getSlideProgress(),
    getData: () => window.sutePresentation && window.sutePresentation.getSlideData(),
    startAuto: (interval) => window.sutePresentation && window.sutePresentation.startAutoAdvance(interval),
    stopAuto: () => window.sutePresentation && window.sutePresentation.stopAutoAdvance()
};