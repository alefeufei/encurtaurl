const form = document.getElementById('shortenForm');
const urlInput = document.getElementById('urlInput');
const submitBtn = document.getElementById('submitBtn');
const newBtn = document.getElementById('newBtn');
const btnText = document.querySelector('.btn-text');
const loader = document.querySelector('.loader');
const errorMsg = document.getElementById('errorMsg');
const resultArea = document.getElementById('resultArea');
const shortUrlLabel = document.getElementById('shortUrlLabel');
const copyBtn = document.getElementById('copyBtn');
const copyFeedback = document.getElementById('copyFeedback');
const urlListBody = document.getElementById('urlListBody');
const refreshBtn = document.getElementById('refreshBtn');

// Reset / Limpar campo ao clicar em NOVO
newBtn.addEventListener('click', () => {
    urlInput.value = '';
    urlInput.focus();
    errorMsg.classList.add('hidden');
    resultArea.classList.add('hidden');
    copyFeedback.classList.remove('show');
});

// Encurtar URL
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
        
        // Atualizar lista de links
        loadRecentUrls();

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

// Copiar URL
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
        alert('Erro ao copiar. Selecione o texto manualmente.');
    }
});

// Carregar últimos 100 links
async function loadRecentUrls() {
    try {
        const response = await fetch('/api/urls');
        if (!response.ok) throw new Error('Erro ao buscar lista');
        
        const urls = await response.json();
        
        if (urls.length === 0) {
            urlListBody.innerHTML = '<tr><td colspan="3" class="empty-td">Nenhum link encurtado ainda.</td></tr>';
            return;
        }

        urlListBody.innerHTML = urls.map(u => `
            <tr>
                <td>
                    <a href="${u.shortUrl}" target="_blank" class="table-link">${u.shortUrl}</a>
                </td>
                <td class="orig-url-cell" title="${escapeHtml(u.original_url)}">
                    ${escapeHtml(u.original_url)}
                </td>
                <td class="clicks-cell">
                    <span class="click-badge">${u.clicks || 0}</span>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading recent URLs:', err);
        urlListBody.innerHTML = '<tr><td colspan="3" class="error-td">Erro ao carregar os links.</td></tr>';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

refreshBtn.addEventListener('click', () => {
    loadRecentUrls();
});

// Carregar lista na inicialização da página
document.addEventListener('DOMContentLoaded', loadRecentUrls);
