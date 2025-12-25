const slots = [
  { title: "DEAR 1:00 PM WEEKLY", key: "1pm", file: "1PM" },
  { title: "DEAR 6:00 PM WEEKLY", key: "6pm", file: "6PM" },
  { title: "DEAR 8:00 PM WEEKLY", key: "8pm", file: "8PM" }
];

function getTodayDateStr() {
  const today = new Date();
  const d = String(today.getDate()).padStart(2, '0');
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const y = today.getFullYear();
  return `${d}-${m}-${y}`;
}

function setActiveNav(pageId) {
  document.querySelectorAll('nav a').forEach(a => {
    if (a.dataset.page === pageId) a.classList.add('active');
    else a.classList.remove('active');
  });
}

function showPage(pageId) {
  setActiveNav(pageId);
  const container = document.querySelector('.container');

  if (pageId === 'home') {
    container.innerHTML = `
      <h1>Welcome to Nagaland Dear Lottery Results</h1>
      <p style="font-size:1.2rem;text-align:center;margin:26px 0;">Easily check latest and old Nagaland lottery results for 1 PM, 6 PM, 8 PM slots. Click navigation links above to view today's or old results and download as PDF.</p>
      <img src="https://nagalandlotteries.com/wp-content/uploads/2022/04/nagaland-state-lotteries.png" alt="Nagaland Lottery" style="display:block;margin:18px auto 30px auto;max-width:220px;width:80%"> 
    `;
  } else if (pageId === 'today') {
    container.innerHTML = `
      <h1>Today’s Nagaland Lottery Results</h1>
      <div id="resultsPreviews"></div>
    `;
    loadTimedResultsPreview(getTodayDateStr());
  } else if (pageId === 'old') {
    container.innerHTML = `
      <h1>Find Old Lottery Results</h1>
      <form class="search-bar" id="oldResultsForm">
        <label for="old-result-date"><b>Select Date:</b></label>
        <input type="date" id="old-result-date" name="date" required/>
        <button type="submit">Search</button>
      </form>
      <div id="oldResultsPreviews"></div>
    `;
    const oldResultsForm = container.querySelector('#oldResultsForm');
    if (oldResultsForm) {
      oldResultsForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const date = document.getElementById('old-result-date').value;
        if (!!date) {
          // Change yyyy-mm-dd to dd-mm-yyyy for the PDF links
          const parts = date.split('-');
          const formatted = `${parts[2]}-${parts[1]}-${parts[0]}`;
          loadTimedResultsPreview(formatted, 'oldResultsPreviews');
        }
      });
    }
  } else {
    let navLinks = [
      { id: 'home', text: 'HOME' },
      { id: 'today', text: "TODAY'S RESULTS" },
      { id: 'old', text: 'OLD RESULTS' },
      { id: 'live', text: 'LIVE DRAW' },
      { id: 'claim', text: 'CLAIM FORMS' },
      { id: 'epaper', text: 'EPAPER' },
      { id: 'contact', text: 'CONTACT' }
    ];
    let label = navLinks.find(x => x.id === pageId)?.text || 'Page';
    container.innerHTML = `<h1>${label}</h1><div style="text-align:center;margin:30px 0 60px 0;font-size:1rem;">This section will be updated soon.</div>`;
  }
}

async function loadTimedResultsPreview(date, containerId = 'resultsPreviews') {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Ask backend for working URLs
  container.innerHTML = '<div style="text-align:center;color:#263159;font-size:1.1rem;">Loading PDF download links...</div>';

  let data = null;
  try {
    const r = await fetch(`/api/result-pdfs?date=${date}`);
    data = await r.json();
  } catch {
    container.innerHTML = '<div style="color:red;">Failed to check PDF links.</div>';
    return;
  }
  let html = '';
  slots.forEach(slot => {
    const slotData = data[slot.key] || {};
    let button = slotData.url
      ? `<a href="${slotData.url}" class="pdf-btn" target="_blank" download>Download PDF (${slotData.source})</a>`
      : `<span style='color:#e33;font-size:1em;font-weight:bold'>No result PDF found for this draw</span>`;
    html += `
      <div style="margin-bottom:36px;text-align:center;">
        <div style="font-size:1.3rem;font-weight:600;color:#263159;margin-bottom:12px;">${slot.title}</div>
        <div class="result-card" style="display:inline-block;margin-bottom:10px;">
          <div class="result-number" style="min-height:2.2em;"></div>
          <div>Date: ${date}</div>
          ${button}
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', () => {
  let navLinks = [
    { id: 'home', text: 'HOME' },
    { id: 'today', text: "TODAY'S RESULTS" },
    { id: 'old', text: 'OLD RESULTS' },
    { id: 'live', text: 'LIVE DRAW' },
    { id: 'claim', text: 'CLAIM FORMS' },
    { id: 'epaper', text: 'EPAPER' },
    { id: 'contact', text: 'CONTACT' }
  ];
  document.querySelectorAll('nav a').forEach(a => {
    let label = a.innerText.trim().toUpperCase();
    let link = navLinks.find(x=>x.text===label);
    if (link) {
      a.dataset.page = link.id;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(link.id);
      });
    }
  });
  showPage('home'); // Default page
});
