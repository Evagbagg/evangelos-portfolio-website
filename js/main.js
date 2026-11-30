// Portfolio website functionality
document.addEventListener('DOMContentLoaded', () => {
    // Define a function that will be called after all components are loaded
    window.initSite = function() {
        console.log('Initializing site functionality...');
        
        // DOM Elements - access these after components are loaded
        const body = document.querySelector('body');
        const themeToggle = document.getElementById('themeToggle');
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = document.querySelectorAll('.nav-link');
        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
        const dropdowns = document.querySelectorAll('.dropdown');
        const scrollToTopBtn = document.getElementById('scrollToTop');
        const currentYearSpan = document.getElementById('current-year');
        const projectFilters = document.querySelectorAll('.filter-button');
        const contactForm = document.getElementById('contactForm');

    // Set current year in footer
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();

     // SAVE scroll position when clicking a project card
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', () => {
            sessionStorage.setItem('scrollY', window.scrollY);
        });
    });
   
    }

    // Theme Switcher
    function initTheme() {
        const savedTheme = localStorage.getItem('theme');
        const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        // Remove existing theme classes to start clean
        body.classList.remove('dark-theme', 'light-theme');

        if (savedTheme === 'dark') {
            body.classList.add('dark-theme');
        } else if (savedTheme === 'light') {
            body.classList.add('light-theme');
        } else if (prefersDarkScheme) {
            body.classList.add('dark-theme');
        } else {
            body.classList.add('light-theme'); // Default to light theme
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            // Determine the new theme by checking if dark-theme is currently active *before* toggling
            const isCurrentlyDark = body.classList.contains('dark-theme');
            if (isCurrentlyDark) {
                body.classList.remove('dark-theme');
                body.classList.add('light-theme');
                localStorage.setItem('theme', 'light');
            } else {
                body.classList.remove('light-theme');
                body.classList.add('dark-theme');
                localStorage.setItem('theme', 'dark');
            }
            // console.log('Theme toggled. Current theme:', body.classList.contains('dark-theme') ? 'dark' : 'light');
        });
    }

    // Mobile Navigation
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }

    // Close mobile nav when clicking a link
    if (navLinks.length > 0) {
        navLinks.forEach(link => {
            if (!link.classList.contains('dropdown-toggle')) {
                link.addEventListener('click', () => {
                    if (navToggle && navMenu && navMenu.classList.contains('active')) {
                        navToggle.classList.remove('active');
                        navMenu.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                });
            }
        });
    }
    
    // Handle dropdown toggles
    if (dropdownToggles.length > 0) {
        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                const dropdown = toggle.closest('.dropdown');
                const isActive = dropdown.classList.contains('active');
                
                dropdowns.forEach(d => d.classList.remove('active'));
                
                if (!isActive || window.innerWidth > 768) {
                    dropdown.classList.toggle('active', !isActive);
                }
            });
        });
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.dropdown')) {
            dropdowns.forEach(dropdown => dropdown.classList.remove('active'));
        }
    });

    // Active Navigation Link on Scroll
    function setActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 100; 

        sections.forEach(section => {
            if (section.offsetTop <= scrollPosition && (section.offsetTop + section.offsetHeight) > scrollPosition) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (section.id && link.getAttribute('href') === `#${section.id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // Scroll to Top Button
    function toggleScrollToTopBtn() {
        if (scrollToTopBtn) {
            scrollToTopBtn.classList.toggle('visible', window.scrollY > 500);
        }
    }

    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Resume PDF Preview/Download
    const previewButtons = document.querySelectorAll('.btn-preview:not(.open-pdf-modal)');
    previewButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!btn.classList.contains('open-pdf-modal')) {
                e.preventDefault();
                const pdfPath = btn.getAttribute('href');
                if (pdfPath && pdfPath !== '#') {
                    window.open(pdfPath, '_blank');
                }
            }
        });
    });

    // Project Filters
    projectFilters.forEach(filter => {
        filter.addEventListener('click', () => {
            const filterValue = filter.getAttribute('data-filter');
            projectFilters.forEach(f => f.classList.remove('active'));
            filter.classList.add('active');
            
            const projectCards = document.querySelectorAll('#projects .project-card');
            projectCards.forEach(card => {
                card.style.display = (filterValue === 'all' || card.getAttribute('data-category') === filterValue) ? 'flex' : 'none';
            });
        });
    });

    // Contact Form
    if (contactForm) {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const btnLabel = submitBtn ? submitBtn.querySelector('.btn-label') : null;
        const statusEl = contactForm.querySelector('.form-status');
        const fields = contactForm.querySelectorAll('input[required], textarea[required]');

        const showStatus = (type, html) => {
            if (!statusEl) return;
            statusEl.className = 'form-status ' + type;
            statusEl.innerHTML = html;
        };

        // Only show field errors after the visitor has interacted with a field
        fields.forEach(field => {
            field.addEventListener('blur', () => field.classList.add('touched'));
            field.addEventListener('input', () => {
                if (field.classList.contains('touched')) field.checkValidity();
            });
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            fields.forEach(field => field.classList.add('touched'));

            if (!contactForm.checkValidity()) {
                const firstInvalid = contactForm.querySelector(':invalid');
                if (firstInvalid) firstInvalid.focus();
                showStatus('error', 'Please fill in all fields correctly.');
                return;
            }

            // Spam bots fill the hidden honeypot field; silently ignore them
            const honey = contactForm.querySelector('[name="_honey"]');
            if (honey && honey.value) return;

            const formData = new FormData(contactForm);
            const subject = formData.get('subject');
            if (subject) formData.set('_subject', 'Website contact: ' + subject);

            if (submitBtn) submitBtn.disabled = true;
            if (btnLabel) btnLabel.textContent = 'Sending...';
            showStatus('', '');

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });
                const data = await response.json().catch(() => ({}));
                const ok = response.ok && data.success !== false && data.success !== 'false';
                if (!ok) throw new Error(data.message || 'Form submission failed');

                contactForm.reset();
                fields.forEach(field => field.classList.remove('touched'));
                showStatus('success', '<i class="fas fa-check-circle"></i> Thank you for your message! I will get back to you soon.');
            } catch (error) {
                console.error('Contact form error:', error);
                showStatus('error', 'Sorry, your message could not be sent. Please email me directly at <a href="mailto:evangelosbangoudis@gmail.com">evangelosbangoudis@gmail.com</a>.');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (btnLabel) btnLabel.textContent = 'Send Message';
            }
        });
    }

    // PDF Modal Functionality
    const modalOverlay = document.getElementById('pdfModalOverlay');
    const pdfModal = document.getElementById('pdfModal');
    const modalCloseBtn = pdfModal ? pdfModal.querySelector('.modal-close-btn') : null;
    const pdfIframe = pdfModal ? pdfModal.querySelector('.modal-body iframe') : null;
    const modalTitleEl = pdfModal ? pdfModal.querySelector('.modal-title') : null;
    const pdfLinks = document.querySelectorAll('a.open-pdf-modal');

    if (modalOverlay && pdfModal && modalCloseBtn && pdfIframe) {
        const openModal = (pdfUrl, title) => {
            if (pdfUrl) {
                pdfIframe.setAttribute('src', pdfUrl);
                if (modalTitleEl) modalTitleEl.textContent = title || 'Document Preview';
                modalOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        };
        const closeModal = () => {
            modalOverlay.classList.remove('active');
            pdfIframe.setAttribute('src', '');
            document.body.style.overflow = '';
        };
        pdfLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pdfUrl = link.getAttribute('href');
                const title = link.getAttribute('data-modal-title') || link.textContent.trim();
                if (pdfUrl && pdfUrl !== '#') openModal(pdfUrl, title);
                else console.warn('PDF link href is missing or invalid:', link);
            });
        });
        modalCloseBtn.addEventListener('click', closeModal);
        const modalOpenBtn = pdfModal.querySelector('.modal-open-btn');
        if (modalOpenBtn) {
            modalOpenBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const iframeSrc = pdfIframe.getAttribute('src');
                if (iframeSrc) {
                    window.open(iframeSrc, '_blank');
                } else {
                    console.warn('Iframe source is empty.');
                }
            });
        }
        modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal(); });
    } else {
        console.warn('Modal elements not found. PDF Modal functionality will not work.');
    }

    // Horizontal Scroll with Arrows Functionality
    function setupHorizontalScroll(sectionId) {
        const sectionElement = document.getElementById(sectionId);
        if (!sectionElement) return;

        const wrapper = sectionElement.querySelector('.horizontal-scroll-wrapper');
        const prevArrow = sectionElement.querySelector('.prev-arrow');
        const nextArrow = sectionElement.querySelector('.next-arrow');
        
        if (!wrapper || !prevArrow || !nextArrow) {
            return;
        }

        let scrollTimeout; 

        function updateArrowStates() {
            if (!wrapper) return; 
            const scrollLeft = wrapper.scrollLeft;
            const scrollWidth = wrapper.scrollWidth;
            const clientWidth = wrapper.clientWidth;

            prevArrow.classList.toggle('disabled', scrollLeft <= 0);
            nextArrow.classList.toggle('disabled', scrollLeft + clientWidth >= scrollWidth - 5);
        }

        prevArrow.addEventListener('click', () => {
            if (wrapper.scrollLeft > 0) {
                 wrapper.scrollBy({ left: -300, behavior: 'smooth' });
            }
        });

        nextArrow.addEventListener('click', () => {
            if (wrapper.scrollLeft + wrapper.clientWidth < wrapper.scrollWidth - 5) {
                wrapper.scrollBy({ left: 300, behavior: 'smooth' });
            }
        });

        wrapper.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(updateArrowStates, 50); 
        });
        
        setTimeout(updateArrowStates, 100); 
        window.addEventListener('resize', () => {
             clearTimeout(scrollTimeout); 
             scrollTimeout = setTimeout(updateArrowStates, 100);
        });
    }

    setupHorizontalScroll('projects');
    setupHorizontalScroll('certifications');

    // Intersection Observer for animations
    function setupIntersectionObserver() {
        const options = { root: null, rootMargin: '0px', threshold: 0.1 };
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                }
            });
        }, options);
        document.querySelectorAll('section, .timeline-item').forEach(el => observer.observe(el));
    }

    // Initialize Functions
    initTheme(); 
    setupIntersectionObserver();
    
    console.log('Site initialization complete.');



// Close project modal
const closeProjectModal = document.getElementById('closeProjectModal');
if (closeProjectModal) {
    closeProjectModal.addEventListener('click', () => {
        document.getElementById('projectModalOverlay').classList.remove('active');
        document.body.style.overflow = '';
    });
}



    // Event Listeners
    window.addEventListener('scroll', () => {
        setActiveLink();
        toggleScrollToTopBtn();
    });
    
    setActiveLink();
    toggleScrollToTopBtn();
    
    console.log('Site initialization complete.');
    };
    
    // Note: initSite will be called by the component loader in index_new.html
});
