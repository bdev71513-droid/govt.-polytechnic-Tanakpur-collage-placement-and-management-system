// Database Configuration for Events
    const EVENTS_DB_NAME = 'CollegeEventsDB';
    const EVENTS_DB_VERSION = 1;
    const EVENTS_STORE_NAME = 'events';

    // Global Variables
    let events = [];
    let eventsDB = null;
    let currentEditingEventId = null;
    let eventToDeleteId = null;

    // DOM Elements
    const eventsGrid = document.getElementById('eventsGrid');
    const emptyState = document.getElementById('emptyState');
    const addEventBtn = document.getElementById('addEventBtn');
    const addEventModal = document.getElementById('addEventModal');
    const closeAddModal = document.getElementById('closeAddModal');
    const cancelAddEvent = document.getElementById('cancelAddEvent');
    const addEventForm = document.getElementById('addEventForm');
    const eventDetailsModal = document.getElementById('eventDetailsModal');
    const closeDetailsModal = document.getElementById('closeDetailsModal');
    const registerForEvent = document.getElementById('registerForEvent');
    const editEventBtn = document.getElementById('editEventBtn');
    const deleteEventBtn = document.getElementById('deleteEventBtn');
    const deleteConfirmModal = document.getElementById('deleteConfirmModal');
    const closeDeleteModal = document.getElementById('closeDeleteModal');
    const cancelDelete = document.getElementById('cancelDelete');
    const confirmDelete = document.getElementById('confirmDelete');
    const deleteEventName = document.getElementById('deleteEventName');
    const statusFilter = document.getElementById('statusFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchBox = document.getElementById('searchBox');

    // Statistics Elements
    const totalEventsEl = document.getElementById('totalEvents');
    const upcomingEventsEl = document.getElementById('upcomingEvents');
    const ongoingEventsEl = document.getElementById('ongoingEvents');
    const completedEventsEl = document.getElementById('completedEvents');

    // Event Listeners
    document.addEventListener('DOMContentLoaded', initEventsPage);
    addEventBtn.addEventListener('click', openAddEventModal);
    closeAddModal.addEventListener('click', () => addEventModal.style.display = 'none');
    cancelAddEvent.addEventListener('click', () => addEventModal.style.display = 'none');
    closeDetailsModal.addEventListener('click', () => eventDetailsModal.style.display = 'none');
    registerForEvent.addEventListener('click', handleEventRegistration);
    editEventBtn.addEventListener('click', handleEditEvent);
    deleteEventBtn.addEventListener('click', showDeleteConfirm);
    closeDeleteModal.addEventListener('click', () => deleteConfirmModal.style.display = 'none');
    cancelDelete.addEventListener('click', () => deleteConfirmModal.style.display = 'none');
    confirmDelete.addEventListener('click', handleDeleteEvent);
    addEventForm.addEventListener('submit', handleAddEvent);
    statusFilter.addEventListener('change', filterEvents);
    categoryFilter.addEventListener('change', filterEvents);
    searchBox.addEventListener('input', filterEvents);

    // Close modals when clicking outside
    [addEventModal, eventDetailsModal, deleteConfirmModal].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.style.display = 'none';
          if (modal === addEventModal) {
            resetAddEventForm();
          }
        }
      });
    });

    // ==================== DATABASE FUNCTIONS ====================

    // Initialize Events Database
    function initEventsDB() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(EVENTS_DB_NAME, EVENTS_DB_VERSION);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
          eventsDB = request.result;
          resolve(eventsDB);
        };
        
        request.onupgradeneeded = (event) => {
          const database = event.target.result;
          
          if (!database.objectStoreNames.contains(EVENTS_STORE_NAME)) {
            const store = database.createObjectStore(EVENTS_STORE_NAME, { 
              keyPath: 'id',
              autoIncrement: true 
            });
            
            store.createIndex('title', 'title', { unique: false });
            store.createIndex('category', 'category', { unique: false });
            store.createIndex('status', 'status', { unique: false });
            store.createIndex('startDate', 'startDate', { unique: false });
          }
        };
      });
    }

    // Save event to database
    function saveEventToDB(eventData) {
      return new Promise((resolve, reject) => {
        const transaction = eventsDB.transaction([EVENTS_STORE_NAME], 'readwrite');
        const store = transaction.objectStore(EVENTS_STORE_NAME);
        const request = store.add(eventData);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });
    }

    // Get all events from database
    function getAllEventsFromDB() {
      return new Promise((resolve, reject) => {
        const transaction = eventsDB.transaction([EVENTS_STORE_NAME], 'readonly');
        const store = transaction.objectStore(EVENTS_STORE_NAME);
        const request = store.getAll();
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });
    }

    // Update event in database
    function updateEventInDB(eventData) {
      return new Promise((resolve, reject) => {
        const transaction = eventsDB.transaction([EVENTS_STORE_NAME], 'readwrite');
        const store = transaction.objectStore(EVENTS_STORE_NAME);
        const request = store.put(eventData);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });
    }

    // Delete event from database
    function deleteEventFromDB(eventId) {
      return new Promise((resolve, reject) => {
        const transaction = eventsDB.transaction([EVENTS_STORE_NAME], 'readwrite');
        const store = transaction.objectStore(EVENTS_STORE_NAME);
        const request = store.delete(Number(eventId));
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });
    }

    // ==================== APPLICATION FUNCTIONS ====================

    // Initialize events page
    async function initEventsPage() {
      try {
        await initEventsDB();
        events = await getAllEventsFromDB();
        
        if (events.length > 0) {
          showEventsGrid();
        } else {
          showEmptyState();
        }
        
        renderEvents();
        updateStatistics();
        
      } catch (error) {
        console.error('Error initializing events page:', error);
        showEmptyState();
        emptyState.innerHTML = `
          <div class="empty-state-icon">❌</div>
          <h3>Error Loading Events</h3>
          <p>There was an error loading events. Please refresh the page and try again.</p>
          <button class="btn-add-event" onclick="location.reload()">
            Refresh Page
          </button>
        `;
      }
    }

    // Show empty state
    function showEmptyState() {
      emptyState.style.display = 'block';
      eventsGrid.style.display = 'none';
    }

    // Show events grid
    function showEventsGrid() {
      emptyState.style.display = 'none';
      eventsGrid.style.display = 'grid';
    }

    // Open add event modal
    function openAddEventModal() {
      currentEditingEventId = null;
      resetAddEventForm();
      document.querySelector('.modal-header h3').textContent = 'Add New Event';
      document.querySelector('.btn-submit').textContent = 'Create Event';
      addEventModal.style.display = 'flex';
    }

    // Reset add event form
    function resetAddEventForm() {
      addEventForm.reset();
      // Set default datetime to current time
      const now = new Date();
      const nowString = now.toISOString().slice(0, 16);
      document.getElementById('eventStart').value = nowString;
      
      // Set end time to 2 hours later
      const endTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      const endString = endTime.toISOString().slice(0, 16);
      document.getElementById('eventEnd').value = endString;
    }

    // Render events grid
    function renderEvents(filteredEvents = events) {
      if (filteredEvents.length === 0) {
        eventsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
            <h3 style="color: #718096; margin-bottom: 1rem;">No events found</h3>
            <p style="color: #a0aec0;">Try changing your filters or add a new event.</p>
          </div>
        `;
        return;
      }

      // Sort events by start date (newest first)
      const sortedEvents = [...filteredEvents].sort((a, b) => 
        new Date(b.startDate) - new Date(a.startDate)
      );

      eventsGrid.innerHTML = sortedEvents.map(event => `
        <div class="event-card ${event.status}">
          <div class="event-status status-${event.status}">
            ${event.status}
          </div>
          <div class="event-content">
            <div style="display: flex; justify-content: between; align-items: flex-start; margin-bottom: 0.5rem;">
              <h3 class="event-title" style="flex: 1; margin-bottom: 0;">${event.title}</h3>
              <button class="btn-delete-card" onclick="showDeleteConfirmFromCard(${event.id}, '${event.title.replace(/'/g, "\\'")}')" title="Delete Event">
                🗑️
              </button>
            </div>
            <p class="event-description">${event.description}</p>
            
            <div class="event-meta">
              <div class="meta-item">
                <i>📅</i>
                <span>${formatEventDate(event.startDate)}</span>
              </div>
              <div class="meta-item">
                <i>📍</i>
                <span>${event.venue}</span>
              </div>
              <div class="meta-item">
                <i>🏷️</i>
                <span>${formatCategory(event.category)}</span>
              </div>
              <div class="meta-item">
                <i>👥</i>
                <span>${event.organizer}</span>
              </div>
            </div>
            
            <div class="event-actions">
              <button class="btn-action btn-details" onclick="showEventDetails(${event.id})">
                View Details
              </button>
              ${event.status === 'upcoming' || event.status === 'ongoing' ? `
                <button class="btn-action btn-register" onclick="registerForEventAction(${event.id})">
                  Register
                </button>
              ` : ''}
              <button class="btn-action btn-edit" onclick="editEventFromCard(${event.id})">
                Edit
              </button>
            </div>
          </div>
        </div>
      `).join('');
    }

    // Show event details
    async function showEventDetails(eventId) {
      const event = events.find(e => e.id == eventId);
      if (!event) return;

      // Update modal content
      document.getElementById('detailEventTitle').textContent = event.title;
      document.getElementById('detailEventStatus').textContent = event.status;
      document.getElementById('detailEventStatus').className = `event-status status-${event.status}`;
      document.getElementById('detailDescription').textContent = event.description;
      document.getElementById('detailCategory').textContent = formatCategory(event.category);
      document.getElementById('detailVenue').textContent = event.venue;
      document.getElementById('detailOrganizer').textContent = event.organizer;
      document.getElementById('detailStart').textContent = formatDateTime(event.startDate);
      document.getElementById('detailEnd').textContent = formatDateTime(event.endDate);
      document.getElementById('detailEmail').textContent = event.contactEmail || 'Not provided';
      document.getElementById('detailPhone').textContent = event.contactPhone || 'Not provided';
      document.getElementById('detailMaxParticipants').textContent = event.maxParticipants || 'No limit';

      // Store current event ID
      currentEditingEventId = eventId;
      registerForEvent.setAttribute('data-event-id', eventId);
      editEventBtn.setAttribute('data-event-id', eventId);
      deleteEventBtn.setAttribute('data-event-id', eventId);

      // Show/hide register button based on status
      registerForEvent.style.display = 
        (event.status === 'upcoming' || event.status === 'ongoing') ? 'inline-block' : 'none';

      // Show modal
      eventDetailsModal.style.display = 'flex';
    }

    // Handle event registration
    function handleEventRegistration() {
      const eventId = registerForEvent.getAttribute('data-event-id');
      registerForEventAction(eventId);
    }

    // Register for event action
    function registerForEventAction(eventId) {
      const event = events.find(e => e.id == eventId);
      
      if (!event) return;

      if (event.registrationLink) {
        // Open registration link in new tab
        window.open(event.registrationLink, '_blank');
      } else {
        // Show success message
        alert(`Successfully registered for "${event.title}"!\n\nWe will contact you at your registered email for further details.`);
        eventDetailsModal.style.display = 'none';
      }
    }

    // Edit event from card
    function editEventFromCard(eventId) {
      const event = events.find(e => e.id == eventId);
      if (!event) return;

      // Fill form with event data
      document.getElementById('eventTitle').value = event.title;
      document.getElementById('eventDescription').value = event.description;
      document.getElementById('eventCategory').value = event.category;
      document.getElementById('eventStatus').value = event.status;
      document.getElementById('eventStart').value = event.startDate.slice(0, 16);
      document.getElementById('eventEnd').value = event.endDate.slice(0, 16);
      document.getElementById('eventVenue').value = event.venue;
      document.getElementById('eventOrganizer').value = event.organizer;
      document.getElementById('eventEmail').value = event.contactEmail || '';
      document.getElementById('eventPhone').value = event.contactPhone || '';
      document.getElementById('eventMaxParticipants').value = event.maxParticipants || '';
      document.getElementById('eventRegistrationLink').value = event.registrationLink || '';

      // Update modal for editing
      currentEditingEventId = eventId;
      document.querySelector('.modal-header h3').textContent = 'Edit Event';
      document.querySelector('.btn-submit').textContent = 'Update Event';

      // Open edit modal
      addEventModal.style.display = 'flex';
    }

    // Handle edit event
    function handleEditEvent() {
      const eventId = editEventBtn.getAttribute('data-event-id');
      editEventFromCard(eventId);
      eventDetailsModal.style.display = 'none';
    }

    // Show delete confirmation from card
    function showDeleteConfirmFromCard(eventId, eventTitle) {
      eventToDeleteId = eventId;
      deleteEventName.textContent = eventTitle;
      deleteConfirmModal.style.display = 'flex';
    }

    // Show delete confirmation
    function showDeleteConfirm() {
      const eventId = deleteEventBtn.getAttribute('data-event-id');
      const event = events.find(e => e.id == eventId);
      
      if (!event) return;

      eventToDeleteId = eventId;
      deleteEventName.textContent = event.title;
      eventDetailsModal.style.display = 'none';
      deleteConfirmModal.style.display = 'flex';
    }

    // Handle delete event
    async function handleDeleteEvent() {
      if (!eventToDeleteId) return;

      const event = events.find(e => e.id == eventToDeleteId);
      if (!event) return;

      try {
        await deleteEventFromDB(eventToDeleteId);
        events = events.filter(e => e.id != eventToDeleteId);
        
        if (events.length === 0) {
          showEmptyState();
        }
        
        renderEvents();
        updateStatistics();
        deleteConfirmModal.style.display = 'none';
        eventToDeleteId = null;
        
        alert(`"${event.title}" has been deleted successfully.`);
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Error deleting event. Please try again.');
      }
    }

    // Handle add event form submission
    async function handleAddEvent(e) {
      e.preventDefault();

      const formData = {
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDescription').value,
        category: document.getElementById('eventCategory').value,
        status: document.getElementById('eventStatus').value,
        startDate: document.getElementById('eventStart').value,
        endDate: document.getElementById('eventEnd').value,
        venue: document.getElementById('eventVenue').value,
        organizer: document.getElementById('eventOrganizer').value,
        contactEmail: document.getElementById('eventEmail').value,
        contactPhone: document.getElementById('eventPhone').value,
        maxParticipants: document.getElementById('eventMaxParticipants').value || null,
        registrationLink: document.getElementById('eventRegistrationLink').value || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      try {
        if (currentEditingEventId) {
          // Update existing event
          formData.id = Number(currentEditingEventId);
          await updateEventInDB(formData);
          events = await getAllEventsFromDB();
          alert('Event updated successfully!');
        } else {
          // Create new event
          await saveEventToDB(formData);
          events = await getAllEventsFromDB();
          
          // Show events grid if this is the first event
          if (events.length === 1) {
            showEventsGrid();
          }
          
          alert('Event created successfully!');
        }
        
        renderEvents();
        updateStatistics();
        
        // Reset form and close modal
        addEventForm.reset();
        addEventModal.style.display = 'none';
        currentEditingEventId = null;
        
      } catch (error) {
        console.error('Error saving event:', error);
        alert('Error saving event. Please try again.');
      }
    }

    // Filter events based on selections
    function filterEvents() {
      const status = statusFilter.value;
      const category = categoryFilter.value;
      const searchTerm = searchBox.value.toLowerCase();

      let filteredEvents = events;

      // Filter by status
      if (status !== 'all') {
        filteredEvents = filteredEvents.filter(event => event.status === status);
      }

      // Filter by category
      if (category !== 'all') {
        filteredEvents = filteredEvents.filter(event => event.category === category);
      }

      // Filter by search term
      if (searchTerm) {
        filteredEvents = filteredEvents.filter(event => 
          event.title.toLowerCase().includes(searchTerm) ||
          event.description.toLowerCase().includes(searchTerm) ||
          event.organizer.toLowerCase().includes(searchTerm) ||
          event.venue.toLowerCase().includes(searchTerm)
        );
      }

      renderEvents(filteredEvents);
    }

    // Update statistics
    function updateStatistics() {
      const total = events.length;
      const upcoming = events.filter(e => e.status === 'upcoming').length;
      const ongoing = events.filter(e => e.status === 'ongoing').length;
      const completed = events.filter(e => e.status === 'completed').length;

      totalEventsEl.textContent = total;
      upcomingEventsEl.textContent = upcoming;
      ongoingEventsEl.textContent = ongoing;
      completedEventsEl.textContent = completed;
    }

    // ==================== HELPER FUNCTIONS ====================

    // Format event date
    function formatEventDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    }

    // Format date and time
    function formatDateTime(dateString) {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }

    // Format category name
    function formatCategory(category) {
      const categoryMap = {
        'technical': 'Technical',
        'cultural': 'Cultural',
        'sports': 'Sports',
        'academic': 'Academic',
        'workshop': 'Workshop',
        'seminar': 'Seminar'
      };
      return categoryMap[category] || category;
    }

    // Make functions globally available for onclick handlers
    window.showEventDetails = showEventDetails;
    window.registerForEventAction = registerForEventAction;
    window.editEventFromCard = editEventFromCard;
    window.showDeleteConfirmFromCard = showDeleteConfirmFromCard;
  