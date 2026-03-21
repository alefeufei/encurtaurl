const form = document.getElementById('shortenForm');
const urlInput = document.getElementById('urlInput');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.querySelector('.btn-text');
const loader = document.querySelector('.loader');
const errorMsg = document.getElementById('errorMsg');
const resultArea = document.getElementById('resultArea');
const shortUrlLabel = document.getElementById('shortUrlLabel');
const copyBtn = document.getElementById('copyBtn');
const copyFeedback = document.getElementById('copyFeedback');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const originalUrl = urlInput.value.trim();
    if (!originalUrl) return;

    // Reset UI
    errorMsg.classList.add('hidden');
    resultArea.classList.add('hidden');
    copyFeedback.classList.remove('show');
    
    // Loading State
    btnText.classList.add('hidden');
    loader.classList.remove('hidden');
    submitBtn.disabled = true;

    try {
        const response = await fetch('/api/shorten', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ originalUrl })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Erro ao encurtar a URL');
        }

        // Show Result
        shortUrlLabel.href = data.shortUrl;
        shortUrlLabel.textContent = data.shortUrl;
        resultArea.classList.remove('hidden');
        
    } catch (err) {
        errorMsg.textContent = err.message;
        errorMsg.classList.remove('hidden');
    } finally {
        // Reset Loading State
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
        submitBtn.disabled = false;
    }
});

copyBtn.addEventListener('click', async () => {
    const url = shortUrlLabel.textContent;
    if (!url) return;

    try {
        await navigator.clipboard.writeText(url);
        copyFeedback.classList.add('show');
        
        setTimeout(() => {
            copyFeedback.classList.remove('show');
        }, 2500);
    } catch (err) {
        console.error('Failed to copy text: ', err);
        // Fallback or alert if clipboard API fails
        alert('Erro ao copiar. Selecione o texto manualmente.');
    }
});
