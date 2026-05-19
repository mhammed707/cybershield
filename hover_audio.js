let isPlayingAudio = false;

function initAudioState() {
    // Load state from localStorage, default to false
    window.isMuted = localStorage.getItem('isMuted') === 'true';
    updateMuteIcon();
    
    const muteToggleBtn = document.getElementById("muteToggle");
    if (muteToggleBtn) {
        // Clone to strip any existing inline event listeners from HTML
        const newBtn = muteToggleBtn.cloneNode(true);
        muteToggleBtn.parentNode.replaceChild(newBtn, muteToggleBtn);
        
        newBtn.addEventListener("click", () => {
            window.isMuted = !window.isMuted;
            localStorage.setItem('isMuted', window.isMuted);
            updateMuteIcon();
            
            if (window.isMuted) {
                window.speechSynthesis.cancel();
                isPlayingAudio = false;
                document.querySelectorAll('.loading-audio').forEach(el => el.classList.remove('loading-audio'));
            }
        });
    }
}

function updateMuteIcon() {
    const muteIcon = document.getElementById("muteIcon");
    if (muteIcon) {
        muteIcon.src = window.isMuted ? "/static/mute-icon.png" : "/static/unmute-icon.png";
        muteIcon.alt = window.isMuted ? "Unmute" : "Mute";
    }
}

function playDescriptionOnHover(element) {
  if (window.isMuted) {
    return;
  }
  
  const descriptionText = element.getAttribute('data-description');
  if (!descriptionText) return;
  
  // Cancel any currently playing speech to prevent hanging
  window.speechSynthesis.cancel();
  
  const language = document.getElementById("languageSelect")?.value || "ar";
  const utterance = new SpeechSynthesisUtterance(descriptionText);
  utterance.lang = language;
  
  utterance.onstart = () => {
    isPlayingAudio = true;
    element.classList.add('loading-audio');
  };
  
  utterance.onend = () => {
    isPlayingAudio = false;
    element.classList.remove('loading-audio');
  };
  
  utterance.onerror = (e) => {
    console.error("SpeechSynthesis error:", e);
    isPlayingAudio = false;
    element.classList.remove('loading-audio');
  };
  
  // Small delay to ensure cancel() clears the buffer
  setTimeout(() => {
    if (!window.isMuted) {
        window.speechSynthesis.speak(utterance);
    }
  }, 50);
}

document.addEventListener('DOMContentLoaded', () => {
  initAudioState();
  
  // Auto-play welcome message upon entering page
  if (!window.isMuted) {
      setTimeout(() => {
          // Find a suitable title to announce
          const pageTitle = document.querySelector('h1')?.innerText || document.querySelector('h2')?.innerText;
          if (pageTitle) {
              window.speechSynthesis.cancel();
              const utterance = new SpeechSynthesisUtterance("مرحباً بك في " + pageTitle);
              utterance.lang = "ar";
              window.speechSynthesis.speak(utterance);
          }
      }, 800); // Short delay to allow DOM to settle
  }

  const hoverElements = document.querySelectorAll('[data-description]');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => playDescriptionOnHover(el));
    el.addEventListener('mouseleave', () => {
        window.speechSynthesis.cancel();
        isPlayingAudio = false;
        el.classList.remove('loading-audio');
    });
  });
});
