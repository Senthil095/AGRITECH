/**
 * Farmer Profile Module
 * Stores user preferences in browser localStorage (NO backend required)
 * Provides auto-population of forms from saved preferences
 * ADDITIVE - doesn't modify existing JS files
 */

const FarmerProfile = {
    /**
     * Save farmer preferences to localStorage
     */
    save: function (data) {
        try {
            localStorage.setItem('farmerProfile', JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Error saving farmer profile:', e);
            return false;
        }
    },

    /**
     * Load farmer preferences from localStorage
     */
    load: function () {
        try {
            const data = localStorage.getItem('farmerProfile');
            return data ? JSON.parse(data) : this.getDefaults();
        } catch (e) {
            console.error('Error loading farmer profile:', e);
            return this.getDefaults();
        }
    },

    /**
     * Get default preferences
     */
    getDefaults: function () {
        return {
            preferredLanguage: 'en',
            commonCrops: [],
            organicFirst: true,
            savedLocation: null,
            savedGPS: { latitude: null, longitude: null },
            favoritePreventiveMeasures: 'organic'
        };
    },

    /**
     * Update a single field
     */
    update: function (field, value) {
        const profile = this.load();
        profile[field] = value;
        this.save(profile);
    },

    /**
     * Clear all saved preferences
     */
    clear: function () {
        try {
            localStorage.removeItem('farmerProfile');
            return true;
        } catch (e) {
            console.error('Error clearing farmer profile:', e);
            return false;
        }
    }
};

/**
 * Auto-populate forms on page load
 */
document.addEventListener('DOMContentLoaded', function () {
    try {
        const profile = FarmerProfile.load();

        // Apply preferred language
        if (profile.preferredLanguage && typeof selectLanguage === 'function') {
            // Don't auto-select, just note it's available
            console.log('Saved language preference:', profile.preferredLanguage);
        }

        // Pre-fill location field if present
        const locationInput = document.getElementById('location');
        if (locationInput && profile.savedLocation) {
            locationInput.value = profile.savedLocation;
        }

        // Pre-fill GPS if present
        if (profile.savedGPS) {
            const latInput = document.getElementById('latitude');
            const lonInput = document.getElementById('longitude');
            if (latInput && profile.savedGPS.latitude) {
                latInput.value = profile.savedGPS.latitude;
            }
            if (lonInput && profile.savedGPS.longitude) {
                lonInput.value = profile.savedGPS.longitude;
            }
        }

        // Pre-check organic preference
        const organicCheckbox = document.getElementById('organicCheckbox') ||
            document.getElementById('preferOrganic');
        if (organicCheckbox && profile.organicFirst) {
            organicCheckbox.checked = true;
        }

        // Pre-select common crop if only one saved
        const cropSelect = document.getElementById('crop');
        if (cropSelect && profile.commonCrops && profile.commonCrops.length === 1) {
            cropSelect.value = profile.commonCrops[0];
        }

    } catch (e) {
        console.error('Error auto-populating from farmer profile:', e);
    }
});

/**
 * Save location when form is submitted (optional enhancement)
 */
function saveLocationPreference(location) {
    if (location) {
        FarmerProfile.update('savedLocation', location);
    }
}

/**
 * Save GPS when used
 */
function saveGPSPreference(latitude, longitude) {
    if (latitude && longitude) {
        FarmerProfile.update('savedGPS', { latitude, longitude });
    }
}

/**
 * Save crop preference when selected
 */
function saveCropPreference(crop) {
    const profile = FarmerProfile.load();
    if (crop && !profile.commonCrops.includes(crop)) {
        profile.commonCrops.push(crop);
        // Keep only last 3 crops
        if (profile.commonCrops.length > 3) {
            profile.commonCrops.shift();
        }
        FarmerProfile.save(profile);
    }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FarmerProfile;
}
