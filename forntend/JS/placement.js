 // Database Configuration for Placement
    const PLACEMENT_DB_NAME = 'PlacementPortalDB';
    const PLACEMENT_DB_VERSION = 1;
    const PLACEMENT_STORE_NAME = 'placement_data';

    // Global Variables
    let placementDB = null;
    let placementData = {
      portalStatus: 'upcoming',
      upcomingDrives: [],
      announcements: [],
      resources: []
    };

    // DOM Elements
    const logoutBtn = document.getElementById('logoutBtn');

    // Event Listeners
    document.addEventListener('DOMContentLoaded', initPlacementPage);
    logoutBtn.addEventListener('click', handleLogout);

    // Initialize placement page
    async function initPlacementPage() {
      try {
        await initPlacementDB();
        await loadPlacementData();
        updatePortalStatus();
        
      } catch (error) {
        console.error('Error initializing placement page:', error);
        showErrorMessage();
      }
    }

    // Initialize Placement Database
    function initPlacementDB() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(PLACEMENT_DB_NAME, PLACEMENT_DB_VERSION);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
          placementDB = request.result;
          resolve(placementDB);
        };
        
        request.onupgradeneeded = (event) => {
          const database = event.target.result;
          
          if (!database.objectStoreNames.contains(PLACEMENT_STORE_NAME)) {
            const store = database.createObjectStore(PLACEMENT_STORE_NAME, { 
              keyPath: 'id',
              autoIncrement: true 
            });
            
            store.createIndex('type', 'type', { unique: false });
            store.createIndex('date', 'date', { unique: false });
          }
        };
      });
    }

    // Load placement data
    async function loadPlacementData() {
      // In a real application, this would fetch data from server
      // For demo, we'll use static data
      
      placementData = {
        portalStatus: 'upcoming',
        upcomingDrives: [
          {
            id: 1,
            company: 'TCS',
            title: 'TCS Digital Hiring',
            date: '2024-04-15',
            venue: 'Main Auditorium',
            package: '7-9 LPA',
            status: 'upcoming'
          },
          {
            id: 2,
            company: 'INFY',
            title: 'Infosys Power Programmer',
            date: '2024-04-22',
            venue: 'CS Department',
            package: '8-12 LPA',
            status: 'upcoming'
          },
          {
            id: 3,
            company: 'WPR',
            title: 'Wipro Elite NLTH',
            date: '2024-05-05',
            venue: 'Seminar Hall',
            package: '6.5 LPA',
            status: 'upcoming'
          }
        ],
        announcements: [
          {
            id: 1,
            title: 'Placement Portal Registration',
            date: '2024-03-01',
            deadline: '2024-03-30',
            description: 'All final year students must complete their placement portal registration by 30th March 2024.',
            important: true
          },
          {
            id: 2,
            title: 'Resume Verification Workshop',
            date: '2024-03-10',
            time: '2:00 PM - 4:00 PM',
            description: 'Attend the resume verification workshop to get your resume reviewed.',
            important: false
          }
        ]
      };
    }

    // Update portal status display
    function updatePortalStatus() {
      const portalStatus = document.querySelector('.portal-status');
      const statusIcon = portalStatus.querySelector('.status-icon');
      const statusTitle = portalStatus.querySelector('.status-title');
      const statusDesc = portalStatus.querySelector('.status-description');

      if (placementData.portalStatus === 'open') {
        portalStatus.className = 'portal-status';
        statusIcon.className = 'status-icon status-open';
        statusIcon.textContent = '✅';
        statusTitle.textContent = 'Placement Portal Open';
        statusDesc.textContent = 'The placement portal is now open for registrations. Complete your profile to participate in drives.';
      } else if (placementData.portalStatus === 'closed') {
        portalStatus.className = 'portal-status closed';
        statusIcon.className = 'status-icon status-closed';
        statusIcon.textContent = '❌';
        statusTitle.textContent = 'Placement Portal Closed';
        statusDesc.textContent = 'The placement portal is currently closed. It will reopen for the next academic year.';
      } else {
        portalStatus.className = 'portal-status upcoming';
        statusIcon.className = 'status-icon status-upcoming';
        statusIcon.textContent = '⏰';
        statusTitle.textContent = 'Placement Portal Opening Soon';
        statusDesc.textContent = 'The placement portal for 2024-25 batch will open shortly. Get your documents ready.';
      }
    }

    // Handle logout
    function handleLogout(e) {
      e.preventDefault();
      if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'index.html';
      }
    }

    // Show error message
    function showErrorMessage() {
      const container = document.querySelector('.placement-container');
      container.innerHTML = `
        <div style="text-align: center; padding: 4rem 2rem;">
          <div style="font-size: 4rem; margin-bottom: 1rem;">❌</div>
          <h2 style="color: #f56565; margin-bottom: 1rem;">Error Loading Placement Data</h2>
          <p style="color: #718096; margin-bottom: 2rem;">
            There was an error loading the placement information. Please try refreshing the page.
          </p>
          <button onclick="location.reload()" style="
            background: #667eea;
            color: white;
            border: none;
            padding: 1rem 2rem;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
          ">Refresh Page</button>
        </div>
      `;
    }

    // Add interactive functionality to buttons
    document.addEventListener('DOMContentLoaded', function() {
      // Add click handlers to view all buttons
      document.querySelectorAll('.view-all').forEach(button => {
        button.addEventListener('click', function() {
          const sectionTitle = this.closest('.section-header').querySelector('.section-title').textContent;
          alert(`Showing all items for: ${sectionTitle}`);
        });
      });

      // Add click handlers to resource links
      document.querySelectorAll('.resource-link').forEach(link => {
        link.addEventListener('click', function(e) {
          e.preventDefault();
          const resourceTitle = this.closest('.resource-card').querySelector('.resource-title').textContent;
          alert(`Accessing: ${resourceTitle}\n\nThis feature would open the actual resource in a real application.`);
        });
      });

      // Add click handlers to drive cards
      document.querySelectorAll('.drive-card').forEach(card => {
        card.addEventListener('click', function() {
          const company = this.querySelector('.drive-title').textContent;
          alert(`Showing details for: ${company}\n\nThis would open detailed drive information in a real application.`);
        });
      });
    });

    // Make current year dynamic in footer
    document.addEventListener('DOMContentLoaded', function() {
      const currentYear = new Date().getFullYear();
      document.querySelector('footer p').textContent = 
        `© ${currentYear} College Placement Portal | Docify - Empowering Careers`;
    });
  