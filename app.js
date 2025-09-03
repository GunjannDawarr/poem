function createHeart() {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.innerHTML = '♥';
            
            // Random size variation
            const sizeRandom = Math.random();
            if (sizeRandom < 0.3) {
                heart.classList.add('small');
            } else if (sizeRandom > 0.7) {
                heart.classList.add('large');
            }
            
            // Random movement pattern
            const patternRandom = Math.random();
            if (patternRandom < 0.6) {
                // Vertical floating (default)
                heart.style.left = Math.random() * 100 + '%';
                heart.style.animationDelay = Math.random() * 3 + 's';
                heart.style.animationDuration = (Math.random() * 4 + 6) + 's';
            } else if (patternRandom < 0.8) {
                // Horizontal floating
                heart.classList.add('horizontal');
                heart.style.top = Math.random() * 100 + '%';
                heart.style.animationDelay = Math.random() * 2 + 's';
                heart.style.animationDuration = (Math.random() * 3 + 8) + 's';
            } else {
                // Diagonal floating
                heart.classList.add('diagonal');
                heart.style.animationDelay = Math.random() * 4 + 's';
                heart.style.animationDuration = (Math.random() * 4 + 10) + 's';
            }
            
            document.getElementById('hearts').appendChild(heart);
            
            // Remove heart after animation
            setTimeout(() => {
                if (heart.parentNode) {
                    heart.remove();
                }
            }, 15000);
        }

        // Create hearts more frequently and with variety
        function startHeartAnimation() {
            // Initial burst of hearts
            for (let i = 0; i < 5; i++) {
                setTimeout(createHeart, i * 200);
            }
            
            // Regular heart creation
            setInterval(createHeart, 800);
            
            // Additional hearts for more coverage
            setInterval(() => {
                if (Math.random() > 0.5) {
                    createHeart();
                }
            }, 1200);
        }

        // Start heart animation when page loads
        window.addEventListener('load', startHeartAnimation);

        async function generatePoem() {
            const apiKey = document.getElementById('apiKey').value.trim();
            const theme = document.getElementById('theme').value.trim();
            const style = document.getElementById('style').value;
            const btn = document.querySelector('.generate-btn');
            const output = document.getElementById('poemOutput');
            const poemText = document.getElementById('poemText');

            // Validation
            if (!apiKey) {
                alert('Please enter your Gemini API key first!');
                return;
            }

            if (!theme) {
                alert('Please enter a theme or keywords for your poem!');
                return;
            }

            // Show loading
            btn.textContent = 'Generating...';
            btn.disabled = true;
            output.style.display = 'block';
            poemText.innerHTML = '<div class="loading">✨ Crafting your poem with love... ✨</div>';

            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Write a beautiful ${style} poem about "${theme}". Make it emotional, creative, and heartfelt. The poem should be original and capture the essence of the theme. Format it nicely with proper line breaks.`
                            }]
                        }],
                        generationConfig: {
                            temperature: 0.9,
                            topK: 1,
                            topP: 1,
                            maxOutputTokens: 2048,
                        }
                    })
                });

                const data = await response.json();

                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    const poem = data.candidates[0].content.parts[0].text;
                    poemText.textContent = poem;
                } else if (data.error) {
                    throw new Error(data.error.message || 'API Error');
                } else {
                    throw new Error('No poem generated. Please try again.');
                }

            } catch (error) {
                console.error('Error:', error);
                poemText.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
            }

            // Reset button
            btn.textContent = 'Generate Poem ✨';
            btn.disabled = false;
        }

        function copyPoem() {
            const poemText = document.getElementById('poemText').textContent;
            navigator.clipboard.writeText(poemText).then(() => {
                alert('Poem copied to clipboard! 💕');
            }).catch(err => {
                alert('Failed to copy poem. Please select and copy manually.');
            });
        }

        function downloadPoem() {
            const poemText = document.getElementById('poemText').textContent;
            const theme = document.getElementById('theme').value || 'poem';
            
            const blob = new Blob([poemText], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${theme.replace(/\s+/g, '_')}_poem.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        // Retry function with delay
        function retryAfterDelay() {
            const retryBtn = document.querySelector('.retry-btn');
            let countdown = 30;
            
            retryBtn.textContent = `⏳ Retrying in ${countdown}s...`;
            retryBtn.disabled = true;
            
            const countdownInterval = setInterval(() => {
                countdown--;
                retryBtn.textContent = `⏳ Retrying in ${countdown}s...`;
                
                if (countdown <= 0) {
                    clearInterval(countdownInterval);
                    generatePoem();
                }
            }, 1000);
        }

        // Enter key support
        document.getElementById('theme').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                generatePoem();
            }
        });

        // Save API key to localStorage
        document.getElementById('apiKey').addEventListener('input', function(e) {
            localStorage.setItem('geminiApiKey', e.target.value);
        });

        // Load saved API key
        window.addEventListener('load', function() {
            const savedKey = localStorage.getItem('geminiApiKey');
            if (savedKey) {
                document.getElementById('apiKey').value = savedKey;
            }
        });