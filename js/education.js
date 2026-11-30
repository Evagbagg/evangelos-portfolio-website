/**
 * EDUCATION MODALS
 * Opens/closes the "View Degree" and "Course Details" pop-ups.
 * Uses event delegation because components are loaded after page load.
 */
(function () {
    function openModal(id) {
        const overlay = document.getElementById(id);
        if (!overlay) return;
        // Move to <body> so fixed positioning is not affected by animated sections
        if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const closeBtn = overlay.querySelector('.edu-modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeModal(overlay) {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.addEventListener('click', function (e) {
        const trigger = e.target.closest('[data-edu-modal]');
        if (trigger) {
            e.preventDefault();
            openModal(trigger.getAttribute('data-edu-modal'));
            return;
        }
        const closeBtn = e.target.closest('.edu-modal-close');
        if (closeBtn) {
            closeModal(closeBtn.closest('.edu-modal-overlay'));
            return;
        }
        if (e.target.classList && e.target.classList.contains('edu-modal-overlay')) {
            closeModal(e.target);
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        document.querySelectorAll('.edu-modal-overlay.active').forEach(closeModal);
    });
})();
