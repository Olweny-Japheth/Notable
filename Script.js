document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('mobile-menu');
    const dropdowns = document.querySelectorAll('.nav-item-dropdown');

    // Navigation UI Helpers
    const closeMenu = () => {
        if (!nav || !menuBtn) return;
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Open menu');
    };

    const openMenu = () => {
        if (!nav || !menuBtn) return;
        nav.classList.add('open');
        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', 'Close menu');
    };

    const closeDropdown = (dropdown, trigger) => {
        if (!dropdown) return;
        dropdown.classList.remove('active', 'open');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
        }
    };

    const openDropdown = (dropdown, trigger) => {
        if (!dropdown) return;
        dropdown.classList.add('active', 'open');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'true');
        }
    };

    const closeAllDropdowns = () => {
        dropdowns.forEach((dropdown) => {
            const trigger = dropdown.querySelector('.menu-trigger');
            closeDropdown(dropdown, trigger);
        });
    };

    if (menuBtn && nav) {
        menuBtn.addEventListener('click', () => {
            const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
            expanded ? closeMenu() : openMenu();
        });

        nav.querySelectorAll('a').forEach((link) => {
            if (!link.closest('.nav-item-dropdown')) {
                link.addEventListener('click', closeMenu);
            }
        });
    }

    // Dropdown Event Listeners
    dropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector('.menu-trigger') || dropdown.querySelector('> a');
        if (!trigger) return;

        trigger.addEventListener('click', (event) => {
            if (window.innerWidth <= 768) {
                event.preventDefault();
                dropdown.classList.toggle('open');
                if (trigger.matches('.menu-trigger')) {
                    const expanded = trigger.getAttribute('aria-expanded') === 'true';
                    trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
                }
            } else if (trigger.matches('.menu-trigger')) {
                event.preventDefault();
                const expanded = trigger.getAttribute('aria-expanded') === 'true';
                if (expanded) {
                    closeDropdown(dropdown, trigger);
                } else {
                    closeAllDropdowns();
                    openDropdown(dropdown, trigger);
                }
            }
        });
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.nav-item-dropdown')) {
            closeAllDropdowns();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            if (nav && nav.classList.contains('open')) {
                closeMenu();
            }
            const activeDropdown = document.querySelector('.nav-item-dropdown.open, .nav-item-dropdown.active');
            if (activeDropdown) {
                const trigger = activeDropdown.querySelector('.menu-trigger');
                closeDropdown(activeDropdown, trigger);
            }
        }
    });

    // Desktop Mega Menu Hover Delay (Intentionality)
    dropdowns.forEach(dropdown => {
        let timeout;
        dropdown.addEventListener('mouseenter', () => {
            if (window.innerWidth > 768) {
                clearTimeout(timeout);
                dropdown.classList.add('active');
            }
        });

        dropdown.addEventListener('mouseleave', () => {
            if (window.innerWidth > 768) {
                timeout = setTimeout(() => {
                    dropdown.classList.remove('active');
                }, 300); // 300ms delay to prevent accidental closure
            }
        });
    });

    // Consent Modal Logic
    const cookieBtn = document.querySelector('.cookie-settings-btn');
    const consentOverlay = document.getElementById('consent-overlay');
    if (cookieBtn && consentOverlay) {
        const consentClose = consentOverlay.querySelector('.consent-close');
        const actionBtns = consentOverlay.querySelectorAll('.btn-consent');
        const accordionItems = consentOverlay.querySelectorAll('.accordion-item');

        const openModal = () => {
            consentOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        const closeModal = () => {
            consentOverlay.classList.remove('active');
            document.body.style.overflow = '';
        };

        cookieBtn.addEventListener('click', openModal);
        consentClose.addEventListener('click', closeModal);
        consentOverlay.addEventListener('click', (e) => { if (e.target === consentOverlay) closeModal(); });
        actionBtns.forEach(btn => btn.addEventListener('click', closeModal));

        // Accordion Toggles
        accordionItems.forEach(item => {
            const trigger = item.querySelector('.accordion-trigger');
            trigger.addEventListener('click', (e) => {
                if (e.target.closest('.toggle-switch')) return; // Don't toggle accordion if clicking the switch
                const isOpen = item.classList.contains('open');
                // Optional: Close other items (Single expansion mode)
                // accordionItems.forEach(i => i.classList.remove('open'));
                item.classList.toggle('open', !isOpen);
                trigger.setAttribute('aria-expanded', !isOpen);
            });
        });
    }

    // Feedback Panel Logic
    const feedbackTab = document.querySelector('.feedback-tab');
    const feedbackPanel = document.getElementById('feedback-popup-panel');
    if (feedbackTab && feedbackPanel) {
        const closeBtn = feedbackPanel.querySelector('.feedback-panel-close');
        const feedbackForm = document.getElementById('feedback-popup-form');

        const togglePanel = () => feedbackPanel.classList.toggle('active');
        const closePanel = () => feedbackPanel.classList.remove('active');

        feedbackTab.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePanel();
        });

        if (closeBtn) closeBtn.addEventListener('click', closePanel);

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (feedbackPanel && !feedbackPanel.contains(e.target) && !feedbackTab.contains(e.target)) {
                closePanel();
            }
        });

        if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = feedbackForm.querySelector('.feedback-submit-btn');
            const originalBtnText = submitBtn ? submitBtn.textContent : "SUBMIT";
            
            // UI Loading State
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "SENDING...";
            }

            const formData = new FormData(feedbackForm);
            const object = Object.fromEntries(formData);
            const json = JSON.stringify(object);

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: json
                });
                
                if (response.status === 200) {
                    feedbackForm.innerHTML = `<div style="text-align:center; padding: 2rem 0;"><h4 style="color:var(--color-accent);">Thank You!</h4><p style="font-size:0.9rem;">Your feedback has been received.</p></div>`;
                    setTimeout(closePanel, 2500);
                } else {
                    throw new Error("Submission failed");
                }
            } catch (error) {
                alert("Connection error. Please try again.");
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
            }
        });
        }
    }
});

const skipLink = document.querySelector('.skip-to-content');
if (skipLink) {
    skipLink.addEventListener('click', (event) => {
        const target = document.getElementById('main-content');
        if (target) {
            target.setAttribute('tabindex', '-1');
            target.focus();
        }
    });
}

// Confetti Celebration for Thank You Page
window.addEventListener('load', () => {
    // Check if we are on the thanks page and the library is loaded
    if (window.location.pathname.includes('thanks.html') && typeof confetti === 'function') {
        // Primary burst from the center-bottom
        confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#1e40af', '#10b981', '#ffffff'] // Brand colors: Blue, Accent, White
        });

        // Side bursts after a short delay for a more dynamic "premium" feel
        setTimeout(() => {
            confetti({
                particleCount: 80,
                angle: 60,
                spread: 60,
                origin: { x: 0, y: 0.75 },
                colors: ['#1e40af', '#10b981']
            });
            confetti({
                particleCount: 80,
                angle: 120,
                spread: 60,
                origin: { x: 1, y: 0.75 },
                colors: ['#1e40af', '#10b981']
            });
        }, 600);
    }
});

// Sticky Header Effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Scroll Progress Bar
window.addEventListener('scroll', () => {
    const progressBarFill = document.getElementById('scroll-progress-bar-fill');
    if (progressBarFill) {
        const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPosition = window.scrollY;
        const progress = (scrollPosition / totalHeight) * 100;
        progressBarFill.style.width = `${progress}%`;
    }
});

// Scroll Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

// Initialize reveal for elements that should fade in
document.querySelectorAll('.feature-row, .why-row, .cta-panel-inner, .features h2, .how-it-works h2, .why-choose h2, .subtitle, .reveal').forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
});

// Initialize staggered reveal for grids (steps, pricing, etc)
document.querySelectorAll('.steps-grid, .stagger-children').forEach(el => {
    el.classList.add('stagger-children');
    revealObserver.observe(el);
});

// Contact Form Submission Handler
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submit-btn');
        const resultDiv = document.getElementById('form-result');
        const formData = new FormData(contactForm);
        const object = Object.fromEntries(formData);
        const json = JSON.stringify(object);

        // Basic client-side validation before submission
        let allFieldsValid = true;
        contactForm.querySelectorAll('input[required], textarea[required]').forEach(input => {
            if (!input.value.trim()) {
                allFieldsValid = false;
                input.focus(); // Focus on the first empty required field
                alert(`Please fill in the "${input.previousElementSibling.textContent}" field.`);
                return;
            }
        });
        if (!allFieldsValid) {
            return; // Stop submission if validation fails
        }

        // UI Loading State
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        resultDiv.style.display = 'none';
        resultDiv.className = 'form-status-message';

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: json
            });
            
            const result = await response.json();

            if (response.status === 200) {
                resultDiv.classList.add('success');
                resultDiv.innerHTML = "Thank you! Your message has been sent successfully.";
                contactForm.reset();
            } else {
                console.error(result);
                resultDiv.classList.add('error');
                resultDiv.innerHTML = result.message || "Something went wrong. Please try again.";
            }
        } catch (error) {
            resultDiv.classList.add('error');
            resultDiv.innerHTML = "Connectivity issue. Please check your internet and try again.";
        } finally {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            resultDiv.style.display = 'block'; // Ensure message is visible
            // Auto-hide success message after 7 seconds
            if(resultDiv.classList.contains('success')) {
                setTimeout(() => { resultDiv.style.display = 'none'; }, 7000);
            }
        }
    });
}

// Back to Top Button Implementation
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inject the HTML component
    const backToTopHTML = `
        <div id="back-to-top" class="back-to-top" role="button" aria-label="Back to top">
            <svg class="progress-circle" width="100%" height="100%" viewBox="-1 -1 102 102">
                <path class="progress-background" d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" />
                <path class="progress-bar" d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" />
            </svg>
            <div class="back-to-top-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="18 15 12 9 6 15"></polyline>
                </svg>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', backToTopHTML);

    const btn = document.getElementById('back-to-top');
    const fillPath = btn.querySelector('.progress-bar');
    const pathLength = fillPath.getTotalLength();

    // Initialize the SVG stroke
    fillPath.style.strokeDasharray = `${pathLength} ${pathLength}`;
    fillPath.style.strokeDashoffset = pathLength;

    const handleScroll = () => {
        const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
        const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        
        // Update progress circle fill
        if (totalHeight > 0) {
            const progress = pathLength - (scrollPosition * pathLength / totalHeight);
            fillPath.style.strokeDashoffset = progress;
        }

        // Toggle button visibility
        if (scrollPosition > 300) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    };

    // Scroll to top click event
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
});
