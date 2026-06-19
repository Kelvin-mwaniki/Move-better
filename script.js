// ===== NAV SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

// ===== MOBILE MENU TOGGLE =====
function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => observer.observe(el));

// ===== STAGGER CARDS =====
document.querySelectorAll('.service-card, .team-card, .testi-card').forEach((card, i) => {
  card.style.transitionDelay = `${(i % 3) * 80}ms`;
});

// ===== BOOKING FORM MODAL =====
const bookingModal = document.getElementById('bookingModal');
const closeBtn = document.querySelector('.close-modal');
const bookingForm = document.getElementById('bookingForm');

// Open modal when "Book Now" or "Book a Session" is clicked
const bookingTriggers = document.querySelectorAll('[data-open-booking]');
bookingTriggers.forEach(trigger => {
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    openBookingModal();
  });
});

// Open booking modal function
function openBookingModal() {
  bookingModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

// Close booking modal function
function closeBookingModal() {
  bookingModal.classList.remove('show');
  document.body.style.overflow = 'auto';
  bookingForm.reset();
}

// Close modal when X is clicked
closeBtn.addEventListener('click', closeBookingModal);

// Close modal when clicking outside the modal
bookingModal.addEventListener('click', (e) => {
  if (e.target === bookingModal) {
    closeBookingModal();
  }
});

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && bookingModal.classList.contains('show')) {
    closeBookingModal();
  }
});

// ===== TOAST NOTIFICATION SYSTEM =====
const toastContainer = document.getElementById('toastContainer');

function showToast(title, message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? '✅' : '🔔';
  
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <div class="toast-msg">${message}</div>
    </div>
    <button class="toast-close">&times;</button>
  `;
  
  // Close button functionality
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  });
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 6 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('hide');
      setTimeout(() => toast.remove(), 300);
    }
  }, 6000);
}

// ===== LOCAL STORAGE & STATE MANAGEMENT =====
let bookings = JSON.parse(localStorage.getItem('physio_bookings') || '[]');
let emails = JSON.parse(localStorage.getItem('physio_emails') || '[]');
let reminders = JSON.parse(localStorage.getItem('physio_reminders') || '[]');
let unreadCount = parseInt(localStorage.getItem('physio_unread_count') || '0');

// Map service keys to friendly names
const serviceNames = {
  'sports-rehab': 'Sports Rehabilitation',
  'manual-therapy': 'Manual Therapy',
  'dry-needling': 'Dry Needling',
  'postural-analysis': 'Postural Analysis',
  'electrotherapy': 'Electrotherapy',
  'post-surgery': 'Post-Surgery Recovery'
};

// Update Notification badge and counts
function updateNotiBadge() {
  const badge = document.getElementById('notiBadge');
  const emailCount = document.getElementById('emailCount');
  const reminderCount = document.getElementById('reminderCount');
  
  emailCount.textContent = emails.length;
  reminderCount.textContent = reminders.length;
  
  if (unreadCount > 0) {
    badge.textContent = unreadCount;
    badge.classList.add('show');
  } else {
    badge.classList.remove('show');
  }
  
  localStorage.setItem('physio_unread_count', unreadCount.toString());
}

// Format timestamp
function formatTime(dateObj) {
  return dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Render Email List
function renderEmails() {
  const emailList = document.getElementById('emailList');
  if (emails.length === 0) {
    emailList.innerHTML = '<div class="empty-state">No emails received yet. Book a session to get a confirmation email.</div>';
    return;
  }
  
  emailList.innerHTML = '';
  // Show newest emails first
  [...emails].reverse().forEach(email => {
    const item = document.createElement('div');
    item.className = 'email-item';
    item.innerHTML = `
      <div class="email-meta">
        <span>PhysioCore Support</span>
        <span class="email-time">${email.timeStr}</span>
      </div>
      <div class="email-subject">${email.subject}</div>
      <div class="email-preview">Hi ${email.name}, your appointment for ${email.serviceName} is...</div>
    `;
    
    item.addEventListener('click', () => {
      openEmailDetail(email);
    });
    
    emailList.appendChild(item);
  });
}

// Render Email Detail View
function openEmailDetail(email) {
  // Check if detail overlay exists, if not create it
  let overlay = document.querySelector('.email-detail-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'email-detail-overlay';
    document.getElementById('notificationCenter').appendChild(overlay);
  }
  
  overlay.innerHTML = `
    <div class="email-detail-header">
      <button class="back-email-btn">← Back</button>
      <div class="email-detail-title">Email Details</div>
    </div>
    <div class="email-detail-body">
      <div class="email-detail-sender">
        <div><span>From:</span> PhysioCore Clinic &lt;appointments@physiocore.com&gt;</div>
        <div><span>To:</span> ${email.name} &lt;${email.email}&gt;</div>
        <div><span>Sent:</span> ${email.timeStr}</div>
      </div>
      <div>
        <p><strong>Dear ${email.name},</strong></p>
        <br>
        <p>Thank you for choosing <strong>PhysioCore — Move Better, Live Better</strong>. We are pleased to confirm your appointment reservation detail below:</p>
        <br>
        <table style="width:100%; border-collapse: collapse; margin: 16px 0; font-size: 0.85rem;">
          <tr style="border-bottom: 1px solid var(--stone);">
            <td style="padding: 8px 0; font-weight:600; color:var(--mid);">Service:</td>
            <td style="padding: 8px 0; text-align:right;">${email.serviceName}</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--stone);">
            <td style="padding: 8px 0; font-weight:600; color:var(--mid);">Date:</td>
            <td style="padding: 8px 0; text-align:right;">${email.date}</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--stone);">
            <td style="padding: 8px 0; font-weight:600; color:var(--mid);">Time:</td>
            <td style="padding: 8px 0; text-align:right;">${email.time}</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--stone);">
            <td style="padding: 8px 0; font-weight:600; color:var(--mid);">Phone Number:</td>
            <td style="padding: 8px 0; text-align:right;">${email.phone}</td>
          </tr>
        </table>
        <p><em>* Please arrive 10 minutes early to fill out clinical intake forms if this is your first time.</em></p>
        <br>
        <p>If you need to reschedule or cancel your session, please contact us at least 24 hours in advance at <strong>+254 115 000 828</strong> or reply to this email.</p>
        <br>
        <p>Warm regards,</p>
        <p><strong>Dr. Sarah Okafor & the PhysioCore Team</strong></p>
        <p style="font-size:0.75rem; color:var(--mid); margin-top:12px;">Kenya Re Towers, Upperhill, Nairobi</p>
      </div>
    </div>
  `;
  
  overlay.querySelector('.back-email-btn').addEventListener('click', () => {
    overlay.classList.remove('open');
  });
  
  overlay.classList.add('open');
}

// Render Reminders List
function renderReminders() {
  const reminderList = document.getElementById('reminderList');
  if (reminders.length === 0) {
    reminderList.innerHTML = '<div class="empty-state">No upcoming reminders. Reminders will appear here before your booking.</div>';
    return;
  }
  
  reminderList.innerHTML = '';
  [...reminders].reverse().forEach(rem => {
    const item = document.createElement('div');
    item.className = 'reminder-item';
    item.innerHTML = `
      <div class="reminder-header">
        <span>${rem.type}</span>
        <span class="time">${rem.sentTime}</span>
      </div>
      <div class="reminder-title">${rem.title}</div>
      <div class="reminder-desc">${rem.desc}</div>
    `;
    reminderList.appendChild(item);
  });
}

// Trigger Simulated Email Confirmation
function triggerBookingEmail(booking) {
  const dateObj = new Date();
  const timeStr = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const emailObj = {
    id: 'email_' + Date.now(),
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    serviceName: serviceNames[booking.service] || booking.service,
    date: booking.date,
    time: booking.time,
    subject: `Confirmed: Booking Reservation for ${serviceNames[booking.service] || booking.service}`,
    timeStr: timeStr
  };
  
  emails.push(emailObj);
  localStorage.setItem('physio_emails', JSON.stringify(emails));
  
  unreadCount++;
  updateNotiBadge();
  renderEmails();
  
  // Show toast notification about new email
  setTimeout(() => {
    showToast('New Email Received', `Booking confirmation sent to ${booking.email}`, 'info');
  }, 1000);
}

// Trigger simulated reminder
function triggerReminder(booking, hoursBefore) {
  const now = new Date();
  const sentTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const reminderObj = {
    id: `rem_${booking.id}_${hoursBefore}`,
    bookingId: booking.id,
    type: `${hoursBefore} Hour Reminder`,
    title: `Upcoming Physio Session Reminder`,
    desc: `Friendly reminder: You have a scheduled appointment for <strong>${serviceNames[booking.service] || booking.service}</strong> on <strong>${booking.date}</strong> at <strong>${booking.time}</strong>.`,
    sentTime: sentTimeStr
  };
  
  // Ensure we don't duplicate this specific reminder
  if (!reminders.some(r => r.id === reminderObj.id)) {
    reminders.push(reminderObj);
    localStorage.setItem('physio_reminders', JSON.stringify(reminders));
    
    unreadCount++;
    updateNotiBadge();
    renderReminders();
    
    showToast('Appointment Reminder', `Your session is starting in ${hoursBefore} hours. Details in your Communication Center.`, 'info');
  }
}

// Background scheduler to check upcoming reminders
function checkReminders() {
  const now = new Date();
  
  bookings.forEach(booking => {
    // Parse booking datetime
    // Format is YYYY-MM-DD and HH:MM
    const bookingDateTime = new Date(`${booking.date}T${booking.time}`);
    if (isNaN(bookingDateTime.getTime())) return;
    
    const diffMs = bookingDateTime - now;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    // Send a 2-hour reminder if it's less than 2 hours away, and not in the past
    if (diffHours > 0 && diffHours <= 2) {
      triggerReminder(booking, 2);
    }
    // Send a 24-hour reminder if it's less than 24 hours away
    if (diffHours > 0 && diffHours <= 24 && diffHours > 2) {
      triggerReminder(booking, 24);
    }
  });
}

// Initialize Notification Center UI Event Listeners
const notiCenter = document.getElementById('notificationCenter');
const notiToggle = document.getElementById('notiCenterToggle');
const notiClose = document.getElementById('closeNotiCenter');

notiToggle.addEventListener('click', () => {
  notiCenter.classList.toggle('open');
  // Clear badge count when opened
  unreadCount = 0;
  updateNotiBadge();
});

notiClose.addEventListener('click', () => {
  notiCenter.classList.remove('open');
});

// Tab Switch Logic
document.querySelectorAll('.noti-center-tabs .tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active from all tabs
    document.querySelectorAll('.noti-center-tabs .tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.noti-center-content .tab-content').forEach(c => c.classList.remove('active'));
    
    // Add active to current
    btn.classList.add('active');
    const targetTab = btn.getAttribute('data-tab');
    if (targetTab === 'emails') {
      document.getElementById('tabEmails').classList.add('active');
    } else {
      document.getElementById('tabReminders').classList.add('active');
    }
  });
});

// Close overlay when clicking outside
document.addEventListener('click', (e) => {
  if (!notiCenter.contains(e.target) && !notiToggle.contains(e.target)) {
    notiCenter.classList.remove('open');
  }
});

// Handle form submission
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const newBooking = {
    id: 'book_' + Date.now(),
    name: document.getElementById('fullName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    date: document.getElementById('preferredDate').value,
    time: document.getElementById('preferredTime').value,
    service: document.getElementById('service').value,
    message: document.getElementById('message').value
  };
  
  // Save booking
  bookings.push(newBooking);
  localStorage.setItem('physio_bookings', JSON.stringify(bookings));
  
  // Log booking info
  console.log('Booking Form Submitted:', newBooking);
  
  // Trigger custom Success Toast
  showToast('Booking Successful!', `Thank you ${newBooking.name}. Your appointment is reserved. Check your email center.`, 'success');
  
  // Simulate email confirmation
  triggerBookingEmail(newBooking);
  
  // DEMO REMINDER: Schedule a simulated 2-hour reminder to pop up in 10 seconds for testing/demo
  setTimeout(() => {
    triggerReminder(newBooking, 2);
  }, 10000);
  
  // Close modal and reset form
  closeBookingModal();
});

// Ensure mobile menu closes when a link is clicked
document.querySelectorAll('.mobile-menu a').forEach(link => {
  link.addEventListener('click', () => {
    toggleMenu();
  });
});

// Initial Page Load Renders
updateNotiBadge();
renderEmails();
renderReminders();

// Start Background Reminder Checks every 10 seconds
setInterval(checkReminders, 10000);
checkReminders();

