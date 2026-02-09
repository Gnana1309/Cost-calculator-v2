/**
 * Walmart Department Data by Retail Market
 * All department names in ENGLISH
 * Add more departments as you identify them
 */

const WALMART_DEPARTMENTS = {
    'US': [ // United States - ONLY VERIFIED DEPARTMENTS
        { number: '20', name: 'Bath' },
        { number: '22', name: 'Bedding' },
        // Add more departments here as needed
    ],
    
    'CA': [ // Canada
        // Add departments as needed
    ],
    
    'MX': [ // Mexico
        // Add departments as needed
    ],
    
    'UK': [ // United Kingdom
        // Add departments as needed
    ],
    
    'CN': [ // China
        // Add departments as needed
    ],
    
    'IN': [ // India
        // Add departments as needed
    ],
    
    'JP': [ // Japan
        // Add departments as needed
    ],
    
    'AR': [ // Argentina
        // Add departments as needed
    ],
    
    'BR': [ // Brazil
        // Add departments as needed
    ],
    
    'CL': [ // Chile
        // Add departments as needed
    ],
    
    'ZA': [ // South Africa
        // Add departments as needed
    ]
};

/**
 * Initialize department dropdowns
 */
function initializeDepartmentDropdowns() {
    const retailMarketSelect = document.getElementById('retailMarket');
    
    if (retailMarketSelect) {
        retailMarketSelect.addEventListener('change', handleRetailMarketChange);
        
        if (retailMarketSelect.value) {
            handleRetailMarketChange();
        }
    }
}

/**
 * Handle retail market selection change
 */
function handleRetailMarketChange() {
    const retailMarket = document.getElementById('retailMarket').value;
    const deptNumberSelect = document.getElementById('deptNumber');
    const deptNameSelect = document.getElementById('deptName');
    
    if (!retailMarket) {
        resetDepartmentDropdowns();
        return;
    }
    
    const departments = WALMART_DEPARTMENTS[retailMarket] || [];
    
    if (departments.length === 0) {
        // No departments defined for this market yet
        deptNumberSelect.innerHTML = '<option value="">No departments defined yet</option>';
        deptNameSelect.innerHTML = '<option value="">No departments defined yet</option>';
        console.log(`⚠️ No departments defined for ${retailMarket} market yet`);
        return;
    }
    
    populateDepartmentNumber(departments);
    populateDepartmentName(departments);
    
    console.log(`✅ Loaded ${departments.length} departments for ${retailMarket} market`);
}

/**
 * Populate department number dropdown
 */
function populateDepartmentNumber(departments) {
    const deptNumberSelect = document.getElementById('deptNumber');
    
    if (!deptNumberSelect) return;
    
    deptNumberSelect.innerHTML = '<option value="">Select Department Number</option>';
    
    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.number;
        option.textContent = `${dept.number} - ${dept.name}`;
        option.dataset.deptName = dept.name;
        deptNumberSelect.appendChild(option);
    });
    
    deptNumberSelect.addEventListener('change', syncDepartmentName);
}

/**
 * Populate department name dropdown
 */
function populateDepartmentName(departments) {
    const deptNameSelect = document.getElementById('deptName');
    
    if (!deptNameSelect) return;
    
    deptNameSelect.innerHTML = '<option value="">Select Department Name</option>';
    
    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.name;
        option.textContent = `${dept.name} (${dept.number})`;
        option.dataset.deptNumber = dept.number;
        deptNameSelect.appendChild(option);
    });
    
    deptNameSelect.addEventListener('change', syncDepartmentNumber);
}

/**
 * Sync department name when number is selected
 */
function syncDepartmentName() {
    const deptNumberSelect = document.getElementById('deptNumber');
    const deptNameSelect = document.getElementById('deptName');
    
    const selectedOption = deptNumberSelect.options[deptNumberSelect.selectedIndex];
    const deptName = selectedOption.dataset.deptName;
    
    if (deptName && deptNameSelect) {
        deptNameSelect.value = deptName;
    }
    
    // Show/hide department-specific fields
    updateDepartmentFields();
}

/**
 * Sync department number when name is selected
 */
function syncDepartmentNumber() {
    const deptNumberSelect = document.getElementById('deptNumber');
    const deptNameSelect = document.getElementById('deptName');
    
    const selectedOption = deptNameSelect.options[deptNameSelect.selectedIndex];
    const deptNumber = selectedOption.dataset.deptNumber;
    
    if (deptNumber && deptNumberSelect) {
        deptNumberSelect.value = deptNumber;
    }
    
    // Show/hide department-specific fields
    updateDepartmentFields();
}

/**
 * Reset department dropdowns
 */
function resetDepartmentDropdowns() {
    const deptNumberSelect = document.getElementById('deptNumber');
    const deptNameSelect = document.getElementById('deptName');
    
    if (deptNumberSelect) {
        deptNumberSelect.innerHTML = '<option value="">Select Market First</option>';
    }
    
    if (deptNameSelect) {
        deptNameSelect.innerHTML = '<option value="">Select Market First</option>';
    }
}

/**
 * Get current selected department
 */
function getCurrentDepartment() {
    const retailMarket = document.getElementById('retailMarket').value;
    const deptNumber = document.getElementById('deptNumber').value;
    
    if (!retailMarket || !deptNumber) return null;
    
    const departments = WALMART_DEPARTMENTS[retailMarket] || [];
    return departments.find(d => d.number === deptNumber);
}

/**
 * Show/hide department-specific fields
 * Bath (20): Show GSM & Product Weight, Hide Thread Count
 * Bedding (22): Hide GSM & Product Weight, Show Thread Count
 */
function updateDepartmentFields() {
    const deptNumber = document.getElementById('deptNumber').value;
    
    // Get all department-specific fields
    const allDeptFields = document.querySelectorAll('.dept-field');
    const placeholder = document.getElementById('field-placeholder-dept');
    
    // Hide all department fields first
    allDeptFields.forEach(field => {
        field.style.display = 'none';
    });
    
    // Show fields for selected department
    if (deptNumber === '20') {
        // Bath: Show GSM & Product Weight
        document.getElementById('field-gsm').style.display = 'block';
        document.getElementById('field-ppw').style.display = 'block';
        
        // Show Bath material table
        const bathTable = document.getElementById('bathMaterialTable');
        const beddingTable = document.getElementById('beddingMaterialTable');
        if (bathTable) bathTable.style.display = 'block';
        if (beddingTable) beddingTable.style.display = 'none';
        
        // Show Bath process table
        const bathProcessTable = document.getElementById('bathProcessTable');
        const beddingProcessTable = document.getElementById('beddingProcessTable');
        if (bathProcessTable) bathProcessTable.style.display = 'block';
        if (beddingProcessTable) beddingProcessTable.style.display = 'none';
        
        // Show Bath overhead table
        const bathOverheadTable = document.getElementById('bathOverheadTable');
        const beddingOverheadTable = document.getElementById('beddingOverheadTable');
        if (bathOverheadTable) bathOverheadTable.style.display = 'block';
        if (beddingOverheadTable) beddingOverheadTable.style.display = 'none';
        
        // Hide Bedding thread count fields
        const fieldThreadCount = document.getElementById('field-threadcount');
        const fieldPicks = document.getElementById('field-picks');
        const fieldThreadCountCalc = document.getElementById('field-threadcount-calc');
        if (fieldThreadCount) fieldThreadCount.style.display = 'none';
        if (fieldPicks) fieldPicks.style.display = 'none';
        if (fieldThreadCountCalc) fieldThreadCountCalc.style.display = 'none';
        
        if (placeholder) placeholder.style.display = 'none';
        console.log('✅ Bath (20) fields displayed: GSM, Product Weight, Bath Material Table');
    } else if (deptNumber === '22') {
        // Bedding: Show Ends/Inch, Picks/Inch, Thread Count (ONLY for Piece, not Sets)
        const productType = document.getElementById('productType')?.value;
        
        if (productType === 'Piece') {
            // Show thread count fields for Piece
            document.getElementById('field-threadcount').style.display = 'block';
            document.getElementById('field-picks').style.display = 'block';
            document.getElementById('field-threadcount-calc').style.display = 'block';
        } else {
            // Hide thread count fields for Sets (components have their own)
            const fieldThreadCount = document.getElementById('field-threadcount');
            const fieldPicks = document.getElementById('field-picks');
            const fieldThreadCountCalc = document.getElementById('field-threadcount-calc');
            if (fieldThreadCount) fieldThreadCount.style.display = 'none';
            if (fieldPicks) fieldPicks.style.display = 'none';
            if (fieldThreadCountCalc) fieldThreadCountCalc.style.display = 'none';
        }
        
        // Show Bedding material table
        const bathTable = document.getElementById('bathMaterialTable');
        const beddingTable = document.getElementById('beddingMaterialTable');
        if (bathTable) bathTable.style.display = 'none';
        if (beddingTable) beddingTable.style.display = 'block';
        
        // Show Bedding process table
        const bathProcessTable = document.getElementById('bathProcessTable');
        const beddingProcessTable = document.getElementById('beddingProcessTable');
        if (bathProcessTable) bathProcessTable.style.display = 'none';
        if (beddingProcessTable) beddingProcessTable.style.display = 'block';
        
        // Show Bedding overhead table
        const bathOverheadTable = document.getElementById('bathOverheadTable');
        const beddingOverheadTable = document.getElementById('beddingOverheadTable');
        if (bathOverheadTable) bathOverheadTable.style.display = 'none';
        if (beddingOverheadTable) beddingOverheadTable.style.display = 'block';
        
        if (placeholder) placeholder.style.display = 'none';
        console.log('✅ Bedding (22) fields displayed: Ends/Inch, Picks/Inch, Thread Count, Bedding Material Table');
    } else {
        // No department selected: show placeholder
        if (placeholder) placeholder.style.display = 'block';
        
        // Hide both material tables
        const bathTable = document.getElementById('bathMaterialTable');
        const beddingTable = document.getElementById('beddingMaterialTable');
        if (bathTable) bathTable.style.display = 'none';
        if (beddingTable) beddingTable.style.display = 'none';
        
        // Hide both process tables
        const bathProcessTable = document.getElementById('bathProcessTable');
        const beddingProcessTable = document.getElementById('beddingProcessTable');
        if (bathProcessTable) bathProcessTable.style.display = 'none';
        if (beddingProcessTable) beddingProcessTable.style.display = 'none';
        
        // Hide Bedding thread count fields
        const fieldThreadCount = document.getElementById('field-threadcount');
        const fieldPicks = document.getElementById('field-picks');
        const fieldThreadCountCalc = document.getElementById('field-threadcount-calc');
        if (fieldThreadCount) fieldThreadCount.style.display = 'none';
        if (fieldPicks) fieldPicks.style.display = 'none';
        if (fieldThreadCountCalc) fieldThreadCountCalc.style.display = 'none';
    }
    
    // Update Consumption fields for Bedding L4.2
    if (typeof generateProcessConsumptionFields === 'function') {
        generateProcessConsumptionFields();
    }
}

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDepartmentDropdowns);
} else {
    initializeDepartmentDropdowns();
}
