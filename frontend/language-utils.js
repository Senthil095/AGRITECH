/**
 * Language Dropdown Utility Functions
 * Handles the dropdown toggle and language selection
 */

/**
 * Toggle the language dropdown open/closed
 */
function toggleLanguageDropdown() {
    const dropdown = document.getElementById('languageDropdown');
    dropdown.classList.toggle('open');
}

/**
 * Select a language and update the UI
 * @param {string} lang - Language code
 */
function selectLanguage(lang) {
    // Update active state in dropdown
    document.querySelectorAll('.lang-option').forEach(option => {
        if (option.dataset.lang === lang) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });

    // Close dropdown
    document.getElementById('languageDropdown').classList.remove('open');

    // Set the language (from translations.js)
    setLanguage(lang);
}

// Close dropdown when clicking outside
document.addEventListener('click', function (event) {
    const dropdown = document.getElementById('languageDropdown');
    if (dropdown && !dropdown.contains(event.target)) {
        dropdown.classList.remove('open');
    }

    // Close mobile menu when clicking outside
    const navMenu = document.getElementById('navMenu');
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    if (navMenu && !navMenu.contains(event.target) && menuToggle && !menuToggle.contains(event.target)) {
        navMenu.classList.remove('active');
    }
});

/**
 * Toggle the mobile navigation menu
 */
function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    const languageSection = document.querySelector('.language-section');
    navMenu.classList.toggle('active');

    // Also toggle language section visibility on mobile
    if (languageSection) {
        if (navMenu.classList.contains('active')) {
            languageSection.style.display = 'block';
        } else {
            languageSection.style.display = '';
        }
    }
}

// Close mobile menu on window resize (when switching to desktop view)
window.addEventListener('resize', function () {
    if (window.innerWidth > 768) {
        const navMenu = document.getElementById('navMenu');
        if (navMenu) {
            navMenu.classList.remove('active');
        }
    }
});
