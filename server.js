// Simple Express backend to fetch working lottery PDF download URLs from both nagalandlotteries.com and lotterysambad.com
// Requires: npm install express node-fetch cheerio

const express = require('express');
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const app = express();
const PORT = process.env.PORT || 3001;

// Helper to check if a url exists
async function urlExists(url) {
  try {
    let res = await fetch(url, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

// Guess possible filenames for both sites (could be improved by actual scraping)
function getDateParts(date) {
  // Expects date: DD-MM-YYYY
  const [DD, MM, YYYY] = date.split('-');
  return { DD, MM, YYYY, YY: YYYY.slice(-2) };
}

function filenameNagaland(date, slot) {
  // (Fallback) pattern: MNYYMMDD.PDF (slot may affect prefix, 'MN', 'EV', etc. - hard to know without scraping)
  // Try common prefixes for demo
  const { DD, MM, YY } = getDateParts(date);
  const codeList = ['MN', 'EV', 'DH', 'SR', 'NS', 'TH', 'FR', 'SA']; // commonly seen
  return codeList.map(prefix => `${prefix}${YY}${MM}${DD}.PDF`);
}

function filenameSambad(date, slot) {
  // Try pattern: [1pm|6pm|8pm]_MNYYMMDD.pdf (pattern and prefix may change)
  const { DD, MM, YY } = getDateParts(date);
  const timeStr = { '1pm': '1pm', '6pm': '6pm', '8pm': '8pm' }[slot];
  const prefix = 'MN'; // Guess based on public naming
  return [`${timeStr}_${prefix}${YY}${MM}${DD}.pdf`];
}

// Main endpoint
app.get('/api/result-pdfs', async (req, res) => {
  // Query params: date=DD-MM-YYYY
  // JS slot keys: 1pm, 6pm, 8pm
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'date required in DD-MM-YYYY' });
  const result = {};
  const slots = ['1pm', '6pm', '8pm'];

  for (const slot of slots) {
    // 1. Try nagalandlotteries.com
    let urlsNaga = filenameNagaland(date, slot).map(file => `https://www.nagalandlotteries.com/download.php?val=old_results/${file}`);
    let workingNaga = '';
    for (let url of urlsNaga) {
      if (await urlExists(url)) { workingNaga = url; break; }
    }

    if (workingNaga) {
      result[slot] = { source: 'nagalandlotteries', url: workingNaga };
      continue;
    }

    // 2. Try lotterysambad.com
    let sambadFiles = filenameSambad(date, slot).map(file => `https://www.lotterysambad.com/wp-content/uploads/${date.slice(6,10)}/${date.slice(3,5)}/${file}`); // e.g. /2025/12/ ...
    let workingSambad = '';
    for (let url of sambadFiles) {
      if (await urlExists(url)) { workingSambad = url; break; }
    }
    if (workingSambad) {
      result[slot] = { source: 'lotterysambad', url: workingSambad };
      continue;
    }
    result[slot] = { source: '', url: '' };
  }

  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Lottery PDF API server running on http://localhost:${PORT}`);
});

