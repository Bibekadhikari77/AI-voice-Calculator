// Global variables
let recognition;
let isListening = false;
let history = JSON.parse(localStorage.getItem('calculationHistory')) || [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeSpeechRecognition();
    loadHistory();
    
    // Event listeners
    document.getElementById('micBtn').addEventListener('click', toggleVoiceInput);
    document.getElementById('calculateBtn').addEventListener('click', performCalculation);
    document.getElementById('clearBtn').addEventListener('click', clearInput);
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
    document.getElementById('copyBtn').addEventListener('click', copyResult);
    document.getElementById('textInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performCalculation();
        }
    });
});

// Initialize Speech Recognition
function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = function() {
            isListening = true;
            document.getElementById('micBtn').classList.add('listening');
            showStatus('Listening... Speak your calculation', 'info');
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('textInput').value = transcript;
            showStatus('I heard: "' + transcript + '"', 'success');
            
            // Auto-calculate after 1 second
            setTimeout(() => {
                performCalculation();
            }, 1000);
        };
        
        recognition.onerror = function(event) {
            showStatus('Error: ' + event.error + '. Please try again.', 'error');
            stopListening();
        };
        
        recognition.onend = function() {
            stopListening();
        };
    } else {
        showStatus('Speech recognition is not supported in this browser. Please use Chrome or Edge.', 'error');
        document.getElementById('micBtn').disabled = true;
    }
}

// Toggle voice input
function toggleVoiceInput() {
    if (isListening) {
        recognition.stop();
    } else {
        recognition.start();
    }
}

// Stop listening
function stopListening() {
    isListening = false;
    document.getElementById('micBtn').classList.remove('listening');
}

// Perform calculation
async function performCalculation() {
    const text = document.getElementById('textInput').value.trim();
    
    if (!text) {
        showStatus('Please enter or speak a calculation', 'error');
        return;
    }
    
    showStatus('Calculating...', 'info');
    
    try {
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            // Update display
            document.getElementById('expressionDisplay').textContent = data.expression;
            document.getElementById('resultDisplay').textContent = data.result;
            
            // Show copy button
            document.getElementById('copyBtn').style.display = 'flex';
            
            // Show success message
            showStatus('✓ Calculation successful!', 'success');
            
            // Speak the result
            speakResult(data.result_text);
            
            // Add to history
            addToHistory(data.expression, data.result);
            
            // Animate the result
            animateResult();
        } else {
            showStatus('❌ ' + data.message, 'error');
            document.getElementById('expressionDisplay').textContent = 'Error - Try examples below';
            document.getElementById('resultDisplay').textContent = '0';
            
            // Add shake animation on error
            const inputElement = document.getElementById('textInput');
            inputElement.classList.add('shake');
            setTimeout(() => {
                inputElement.classList.remove('shake');
            }, 500);
        }
    } catch (error) {
        showStatus('Connection error. Please try again.', 'error');
        console.error('Error:', error);
    }
}

// Clear input
function clearInput() {
    document.getElementById('textInput').value = '';
    document.getElementById('expressionDisplay').textContent = 'Ready to calculate...';
    document.getElementById('resultDisplay').textContent = '0';
    document.getElementById('statusMessage').textContent = '';
    document.getElementById('statusMessage').className = 'status-message';
    document.getElementById('copyBtn').style.display = 'none';
}

// Copy result to clipboard
function copyResult() {
    const result = document.getElementById('resultDisplay').textContent;
    
    if (result && result !== '0') {
        navigator.clipboard.writeText(result).then(() => {
            const copyBtn = document.getElementById('copyBtn');
            copyBtn.classList.add('copied');
            copyBtn.innerHTML = '<i class="fas fa-check"></i>';
            showStatus('✓ Result copied to clipboard!', 'success');
            
            setTimeout(() => {
                copyBtn.classList.remove('copied');
                copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
            }, 2000);
        }).catch(err => {
            showStatus('Failed to copy to clipboard', 'error');
        });
    }
}

// Show status message
function showStatus(message, type) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
    statusElement.className = 'status-message ' + type;
    
    // Add slide-in animation
    statusElement.style.animation = 'slideInRight 0.3s ease-out';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusElement.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = 'status-message';
        }, 300);
    }, 5000);
}

// Speak result using browser's speech synthesis
function speakResult(text) {
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        window.speechSynthesis.speak(utterance);
    }
}

// Animate result display
function animateResult() {
    const resultDisplay = document.getElementById('resultDisplay');
    resultDisplay.style.animation = 'none';
    setTimeout(() => {
        resultDisplay.style.animation = 'scaleIn 0.5s ease-out';
    }, 10);
}

// Add to history
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toLocaleString()
    };
    
    history.unshift(historyItem);
    
    // Keep only last 10 items
    if (history.length > 10) {
        history = history.slice(0, 10);
    }
    
    localStorage.setItem('calculationHistory', JSON.stringify(history));
    loadHistory();
}

// Load history
function loadHistory() {
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
        return;
    }
    
    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item" style="animation-delay: ${index * 0.1}s">
            <div class="expression">${item.expression} = ${item.result}</div>
            <div class="result">${item.timestamp}</div>
        </div>
    `).join('');
}

// Clear history
function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        history = [];
        localStorage.removeItem('calculationHistory');
        loadHistory();
        showStatus('History cleared', 'info');
    }
}

// Set example
function setExample(text) {
    document.getElementById('textInput').value = text;
    performCalculation();
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + Enter to calculate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        performCalculation();
    }
    // Escape to clear
    if (e.key === 'Escape') {
        clearInput();
    }
    // Ctrl/Cmd + M to toggle microphone
    if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
        e.preventDefault();
        toggleVoiceInput();
    }
});
