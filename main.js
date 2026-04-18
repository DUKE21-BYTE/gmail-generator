import './style.css';

const emailInput = document.getElementById('emailInput');
const amountInput = document.getElementById('amountInput');
const maxComboText = document.getElementById('maxComboText');
const useDots = document.getElementById('useDots');
const usePlus = document.getElementById('usePlus');
const generateBtn = document.getElementById('generateBtn');
const resultsContainer = document.getElementById('results');
const countDisplay = document.getElementById('countDisplay');
const outputArea = document.getElementById('outputArea');
const copyAllBtn = document.getElementById('copyAllBtn');
const downloadBtn = document.getElementById('downloadBtn');

let currentMaxCombo = 0;

function calculateCombinations(username) {
  const length = username.length;
  if (length <= 1) return 10; // Only +1 to +9 plus nothing
  
  let combos = Math.pow(2, length - 1);
  if (usePlus.checked) {
      combos *= 10;
  }
  return combos;
}

function updateMaxCombos() {
  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    maxComboText.textContent = 'Maximum combinations: 0';
    currentMaxCombo = 0;
    return;
  }
  
  const [username, domain] = email.split('@');
  if (!username) return;

  if (useDots.checked) {
    currentMaxCombo = calculateCombinations(username);
  } else if (usePlus.checked) {
    currentMaxCombo = 10;
  } else {
    currentMaxCombo = 1;
  }
  
  maxComboText.textContent = `Maximum combinations based on settings: ${currentMaxCombo.toLocaleString()}`;
  if (parseInt(amountInput.value) > currentMaxCombo) {
      amountInput.value = currentMaxCombo > 50000 ? 50000 : currentMaxCombo;
  }
}

function generateSystematicDots(username) {
    if (username.length <= 1) return [username];
    const results = [];
    const max = Math.pow(2, username.length - 1);
    
    for (let i = 0; i < max; i++) {
        let bin = i.toString(2).padStart(username.length - 1, '0');
        let current = username[0];
        for (let j = 0; j < bin.length; j++) {
            if (bin[j] === '1') {
                current += '.';
            }
            current += username[j+1];
        }
        results.push(current);
    }
    return results;
}

function generateEmails() {
  const email = emailInput.value.trim().toLowerCase();
  
  if (!email || !email.includes('@')) {
    alert('Please enter a valid base email address.');
    return;
  }

  const [username, domain] = email.split('@');
  if (domain !== 'gmail.com') {
      console.warn('WARNING: This tool is designed primarily for @gmail.com addresses. Other providers may not support this alias trick.');
  }

  let amount = parseInt(amountInput.value, 10);
  if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount.');
      return;
  }

  if (amount > currentMaxCombo && currentMaxCombo > 0) {
      amount = currentMaxCombo;
      amountInput.value = currentMaxCombo;
  }
  
  if (amount > 50000) {
      alert("Capping generation to 50,000 to prevent browser freezing.");
      amount = 50000;
  }

  const generated = new Set();
  
  let dotPermutations = [username];
  if (useDots.checked && username.length > 1) {
      dotPermutations = generateSystematicDots(username);
  }

  if (amount < currentMaxCombo) {
      dotPermutations.sort(() => 0.5 - Math.random());
  }

  let count = 0;
  
  for (let u of dotPermutations) {
      if (count >= amount) break;
      
      if (usePlus.checked) {
          generated.add(`${u}@${domain}`);
          count++;
          if (count >= amount) break;
          
          for (let p = 1; p <= 9; p++) {
              if (count >= amount) break;
              generated.add(`${u}+${p}@${domain}`);
              count++;
          }
      } else {
          generated.add(`${u}@${domain}`);
          count++;
      }
  }

  const resultsArray = Array.from(generated);
  outputArea.value = resultsArray.join('\n');
  countDisplay.textContent = resultsArray.length.toLocaleString();
  resultsContainer.classList.remove('hidden');
}

emailInput.addEventListener('input', updateMaxCombos);
useDots.addEventListener('change', updateMaxCombos);
usePlus.addEventListener('change', updateMaxCombos);
generateBtn.addEventListener('click', generateEmails);

copyAllBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(outputArea.value);
        const originalText = copyAllBtn.textContent;
        copyAllBtn.textContent = 'Copied!';
        setTimeout(() => copyAllBtn.textContent = originalText, 2000);
    } catch (err) {
        alert('Failed to copy text. Please select and copy manually.');
    }
});

downloadBtn.addEventListener('click', () => {
    const text = outputArea.value;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated_aliases_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

// Initial trigger
updateMaxCombos();
