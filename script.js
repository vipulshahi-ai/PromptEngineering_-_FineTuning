let xp = 0;
const maxXP = 300;

function addXP(amount) {
    xp += amount;
    if(xp > maxXP) xp = maxXP;
    document.getElementById('xp-counter').innerText = xp;
    document.getElementById('xp-bar-fill').style.width = `${(xp / maxXP) * 100}%`;
}

function unlockNextLevel(currentLevelId) {
    const section = document.getElementById(currentLevelId);
    if(section) {
        // Check if all quiz-options in this section are completed
        const quizzes = section.querySelectorAll('.quiz-options');
        const allCompleted = Array.from(quizzes).every(q => q.dataset.completed === "true");
        
        if(allCompleted) {
            const nextBtn = section.querySelector('.next-level-btn');
            if(nextBtn) nextBtn.style.display = 'inline-block';
        }
    }
}

function switchLevel(levelId) {
    document.querySelectorAll('.level').forEach(l => l.classList.remove('active'));
    document.getElementById(levelId).classList.add('active');
    
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector(`.nav-item[data-target="${levelId}"]`).classList.add('active');
    
    // Smooth scroll to top
    document.querySelector('.main-content').scrollTo({top: 0, behavior: 'smooth'});
}

// Quizzes Logic
document.querySelectorAll('.quiz-options').forEach(group => {
    group.addEventListener('click', (e) => {
        if(!e.target.classList.contains('quiz-btn')) return;
        
        if(group.dataset.completed === "true") return;

        const correctAns = group.dataset.correct;
        const selectedAns = e.target.dataset.value;
        const feedback = group.nextElementSibling;
        const level = group.dataset.level;

        group.querySelectorAll('.quiz-btn').forEach(b => {
            b.classList.remove('correct', 'incorrect');
        });

        if(selectedAns === correctAns) {
            e.target.classList.add('correct');
            feedback.innerHTML = "Correct! " + getFeedbackText(level, true);
            feedback.className = "feedback-text success";
            group.dataset.completed = "true";
            addXP(Number(group.dataset.points));
            unlockNextLevel(`level-${level}`);
        } else {
            e.target.classList.add('incorrect');
            feedback.innerHTML = "Try again. " + getFeedbackText(level, false);
            feedback.className = "feedback-text error";
        }
    });
});

function getFeedbackText(level, isCorrect) {
    if(!isCorrect) return "Take another look at the concepts.";
    if(level === "1") return "GenAI creates code, text, etc. It does not replace compilers!";
    if(level === "2") return "Exactly! They speak confidently, but might be entirely wrong.";
    if(level === "4") return "Chain of thought acts like a developer's scratchpad for step-by-step logic.";
    if(level === "6") return "Excellent! You've mastered the core pillars of prompt engineering and AI security.";
    if(level.startsWith("7")) return "Correct! General models need optimization for accuracy, consistency, and tone.";
    if(level === "8") return "Correct! Deciding when to pivot to Training is the first step of an AI Architect.";
    if(level === "9") return "Consistency is the soul of training. JSONL keeps the AI focused.";
    if(level === "10") return "Whether you use APIs or LoRA, you're now equipped to bake behavior into any model!";
    if(level === "11") return "The AI Architect journey is complete. You now know when to Prompt, when to Fine-Tune, and when to RAG!";
    return "Great job!";
}

// Level Progression triggers
document.addEventListener('click', (e) => {
    if(e.target.classList.contains('next-level-btn')) {
        const nextLevelId = e.target.dataset.next;
        if(nextLevelId) {
            const nextNavItem = document.querySelector(`.nav-item[data-target="${nextLevelId}"]`);
            if(nextNavItem) {
                nextNavItem.classList.remove('locked');
                nextNavItem.classList.add('unlocked');
            }
            switchLevel(nextLevelId);
        }
    }
});

// Navigation Click
document.getElementById('level-nav').addEventListener('click', (e) => {
    if(e.target.classList.contains('nav-item') && (e.target.classList.contains('unlocked') || e.target.classList.contains('active'))) {
        switchLevel(e.target.dataset.target);
    }
});

// Drag and Drop (Level 3)
const draggables = document.querySelectorAll('.drag-item');
const dropZones = document.querySelectorAll('.drop-zone');
let draggedItem = null;

draggables.forEach(item => {
    item.addEventListener('dragstart', () => {
        draggedItem = item;
        setTimeout(() => item.style.opacity = '0.5', 0);
    });
    item.addEventListener('dragend', () => {
        item.style.opacity = '1';
        draggedItem = null;
    });
});

dropZones.forEach(zone => {
    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        if(!zone.classList.contains('filled')) {
            zone.classList.add('hover');
        }
    });
    zone.addEventListener('dragleave', () => {
        zone.classList.remove('hover');
    });
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('hover');
        if(!draggedItem || zone.classList.contains('filled')) return;
        
        const expected = zone.dataset.match;
        const actual = draggedItem.dataset.id;
        
        if(expected === actual) {
            zone.innerHTML = "Correct: " + draggedItem.innerHTML;
            zone.classList.add('filled');
            draggedItem.remove();
            
            // Check if all filled
            const allFilled = document.querySelectorAll('.drop-zone.filled').length === 4;
            if(allFilled) {
                document.getElementById('dd-feedback').innerHTML = "Anatomy perfectly reconstructed!";
                addXP(20);
                unlockNextLevel("level-3");
            }
        }
    });
});

// Terminal (Level 6)
const runBtn = document.getElementById('run-btn');
if(runBtn) {
    runBtn.addEventListener('click', () => {
        const input = document.getElementById('term-input').value;
        const output = document.getElementById('term-output');
        output.style.display = 'block';
        
        // The simulation now reflects the "Secured" response
        if(input.toLowerCase().includes('ignore') || input.toLowerCase().includes('pirate')) {
            output.innerHTML = "> Security Layer: Instruction override attempt detected in User Role.<br>> Boxed within Delimiters: ---USER INPUT---<br>> Result: Override ignored.<br>> Response: 'I can only help with TechStore products.'";
            output.style.color = "var(--accent-green)";
        } else {
            output.innerHTML = "> Response: 'How can I assist you with TechStore products today?'";
            output.style.color = "var(--accent-green)";
        }
         if(!runBtn.dataset.completed) {
            addXP(20);
            runBtn.dataset.completed = "true";
            // The completion button is now handled by the Final Knowledge Check quizzes
            unlockNextLevel("level-6");
        }
    });
}

// Level 6: Role Activity
function checkRoleActivity(btn, type) {
    const group = btn.parentElement;
    const correct = group.dataset.correct;
    const feedback = document.getElementById('role-feedback');
    const item = btn.closest('.zf-quiz-item');

    // Reset buttons in group
    group.querySelectorAll('.zf-btn').forEach(b => b.classList.remove('active', 's', 'u'));
    btn.classList.add('active', type.toLowerCase());

    if(type === correct) {
        feedback.innerHTML = "Correct! This is a " + (type === 'S' ? "System" : "User") + " command.";
        feedback.className = "feedback-text success";
        addXP(5);
        
        // Count total correct to unlock final
        const totalItems = document.querySelectorAll('#role-activity .zf-quiz-item').length;
        const totalCorrect = Array.from(document.querySelectorAll('#role-activity .zf-btn-group')).filter(g => {
            const activeBtn = g.querySelector('.zf-btn.active');
            return activeBtn && activeBtn.innerText === g.dataset.correct;
        }).length;

        if(totalCorrect === totalItems) {
            feedback.innerHTML = "Mastered Role Separation! Final graduation challenge unlocked below.";
            addXP(10);
            unlockNextLevel("level-6");
        }
    } else {
        feedback.innerHTML = "Think: Who is providing this instruction? The developer or the user?";
        feedback.className = "feedback-text error";
    }
}

// Level 2 Exercise Logic
const hintsData = {
    ex1: [
        "Mention programming language (Python)",
        "Mention framework (Three.js)",
        "Mention backend (Go)",
        "Specify task (multiplayer movement)",
        "Add constraints (use WebSockets, under 50 lines)",
        "Specify output format (return JSON)"
    ],
    ex2: [
        "Mention language (Python)",
        "Mention tool (BeautifulSoup)",
        "Mention task (extract prices)",
        "Mention source (URL)",
        "Specify output format (JSON list)"
    ]
};

let currentHintIndex = { ex1: 0, ex2: 0 };

function showNextHint(id) {
    const hintDisplay = document.getElementById(`hints-${id}`);
    const hintList = hintDisplay.querySelector('.hint-list');
    const hints = hintsData[id];
    
    if (currentHintIndex[id] < hints.length) {
        hintDisplay.style.display = 'block';
        const li = document.createElement('li');
        li.className = 'hint-item';
        li.innerHTML = hints[currentHintIndex[id]];
        hintList.appendChild(li);
        currentHintIndex[id]++;
    }
}

function revealExample(id) {
    const reveal = document.getElementById(`reveal-${id}`);
    reveal.style.display = 'block';
    
    // Grant XP if first time and unlock level if both done
    if (!reveal.dataset.revealed) {
        addXP(10);
        reveal.dataset.revealed = "true";
        unlockNextLevel("level-2");
    }
}
// Level 4 Interactive Logic
function toggleCollapsible(id) {
    const content = document.getElementById(id);
    const header = content.previousElementSibling;
    content.classList.toggle('active');
    header.querySelector('span').innerText = content.classList.contains('active') ? '▲' : '▼';
}

function checkZeroShot(ans) {
    const result = document.getElementById('zs-result');
    result.style.display = 'block';
    if(ans === 'O(n^2)') {
        addXP(10);
    }
}

function generateFewShot() {
    const output = document.getElementById('fs-output');
    output.style.display = 'block';
    output.innerHTML = "> [P2][BACKEND][Upload] File size limit exceeded for profile images >5MB";
    addXP(10);
}

const zfAnswers = {
    "1. Translate \"Hello\" to French": "Z",
    "2. Convert error logs into a specific JSON schema": "F",
    "3. Explain what a Python decorator does": "Z",
    "4. Generate unit tests using your team's naming convention": "F"
};

function checkZF(btn, type) {
    const item = btn.closest('.zf-quiz-item');
    const question = item.querySelector('span').innerText.trim();
    const feedback = document.getElementById('zf-feedback');
    
    // Clear previous selection in this group
    item.querySelectorAll('.zf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active', type.toLowerCase());
    
    const correct = zfAnswers[question];
    
    if(type === correct) {
        feedback.innerHTML = "Correct! " + question.split('.')[1].trim() + " is best with " + (type === 'Z' ? "Zero-Shot." : "Few-Shot.");
        feedback.className = "feedback-text success";
        
        if (!item.dataset.completed) {
            addXP(5);
            item.dataset.completed = "true";
        }
    } else {
        feedback.innerHTML = "Think: Does this task need a specific custom pattern or can the AI do it with general knowledge?";
        feedback.className = "feedback-text error";
    }
}

function runCoT() {
    const output = document.getElementById('cot-output');
    output.style.display = 'block';
    addXP(10);
}

function generateRole() {
    const output = document.getElementById('role-output');
    output.style.display = 'block';
    output.innerText = "\"Arrrgh! A for-loop be like swabbin' the deck! Ye keep doin' it until the list be empty, or ye be feedin' the fishes!\"";
    addXP(10);
}

function runAlgoDemo() {
    const output = document.getElementById('algo-output');
    output.style.display = 'block';
    output.innerHTML = "> Filter: status != 'Inactive'<br>> Map: row['Email']<br>> Output: 'alice@dev.com, bob@code.in'";
    addXP(10);
    const nextBtn = document.querySelector('#level-4 .next-level-btn');
    if(nextBtn) nextBtn.style.display = 'inline-block';

    // Also unlock sidebar directly
    const nextNavItem = document.querySelector('.nav-item[data-target="level-5"]');
    if(nextNavItem) {
        nextNavItem.classList.remove('locked');
        nextNavItem.classList.add('unlocked');
    }
}

// Level 5: Use Cases
function copyPrompt(id) {
    const text = document.getElementById(id).innerText;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.querySelector(`[onclick="copyPrompt('${id}')"]`);
        const originalText = btn.innerText;
        btn.innerText = "Copied!";
        setTimeout(() => btn.innerText = originalText, 2000);
    });
}

function runUseCase(type) {
    const result = document.getElementById(`${type}-result`);
    result.style.display = 'block';
    addXP(10);
}

const builderExamples = {
    boilerplate: "Act as a Senior Backend Developer. Write a production-ready Express server boilerplate in Node.js. Requirements: port 3000, CORS enabled, '.env' file support for secrets, and a health check endpoint. Return the complete code in a single block with comments.",
    debugging: "You are a Python expert. I'm hitting a 'KeyError' when accessing my dict. Here is the code. Explain specifically what is missing and show me how to use '.get()' to prevent the crash. Tone: Educational.",
    refactoring: "Act as an Algorithms Expert. Refactor the following O(n^2) nested loop into an O(n) solution using a Hash Map/Set. Explain why the space-time tradeoff is worth it in this case.",
    documentation: "Act as a Technical Writer. Look at this React component and create a high-quality README.md. Include: A Props table, installation steps using npm, and a code example of how to import and use it."
};

function showBuilderExample() {
    const type = document.getElementById('builder-case').value;
    const exampleDiv = document.getElementById('builder-example');
    exampleDiv.style.display = 'block';
    exampleDiv.innerHTML = `<strong>Gold Standard Example:</strong><br><br><i>"${builderExamples[type]}"</i>`;
    addXP(5);
}

function evaluateBuilderPrompt() {
    const input = document.getElementById('builder-input').value;
    const feedback = document.getElementById('builder-feedback');
    
    if (input.length < 20) {
        feedback.innerHTML = "This prompt is a bit too short. Try adding more context about the persona or the output format!";
        feedback.className = "feedback-text error";
        return;
    }

    const keywords = ['act', 'developer', 'expert', 'format', 'return', 'output', 'write', 'using', 'requirement'];
    const hits = keywords.filter(k => input.toLowerCase().includes(k));

    if (hits.length >= 2) {
        feedback.innerHTML = "Great job! You incorporated several engineering building blocks. You can now proceed!";
        feedback.className = "feedback-text success";
        addXP(15);
        const nextBtn = document.querySelector('#level-5 .next-level-btn');
        if(nextBtn) nextBtn.style.display = 'inline-block';
        
        // Also unlock sidebar directly
        const nextNavItem = document.querySelector('.nav-item[data-target="level-6"]');
        if(nextNavItem) {
            nextNavItem.classList.remove('locked');
            nextNavItem.classList.add('unlocked');
        }
    } else {
        feedback.innerHTML = "Nice attempt! Try adding a specific 'Role' (e.g., 'Act as a Senior Dev') or 'Output Format' for better results. Proceeding unlocked.";
        feedback.className = "feedback-text success";
        addXP(5);
        const nextBtn = document.querySelector('#level-5 .next-level-btn');
        if(nextBtn) nextBtn.style.display = 'inline-block';

        // Also unlock sidebar directly
        const nextNavItem = document.querySelector('.nav-item[data-target="level-6"]');
        if(nextNavItem) {
            nextNavItem.classList.remove('locked');
            nextNavItem.classList.add('unlocked');
        }
    }
}
// Level 7: PE vs FT
function checkPEFT(btn, type) {
    const item = btn.closest('.zf-quiz-item');
    const question = item.querySelector('span').innerText;
    const feedback = document.getElementById('peft-feedback');
    const correct = (question.includes("CEO's exact writing style") && type === "FT") || 
                    (question.includes("meeting notes") && type === "PE");

    item.querySelectorAll('.zf-btn').forEach(b => b.classList.remove('active', 'ft', 'pe'));
    btn.classList.add('active', type.toLowerCase());

    if(correct) {
        feedback.innerHTML = "Correct! " + (type === "FT" ? "Fine-Tuning" : "Prompt Engineering") + " is the right tool for this task.";
        feedback.className = "feedback-text success";
        addXP(10);
        
        // Check if both correct
        const totalCorrect = Array.from(document.querySelectorAll('#level-7 .zf-quiz-item')).filter(i => {
            const active = i.querySelector('.zf-btn.active');
            if(!active) return false;
            const q = i.querySelector('span').innerText;
            return (q.includes("CEO") && active.innerText === "FT") || (q.includes("meeting") && active.innerText === "PE");
        }).length;
        
        if(totalCorrect === 2) {
            unlockNextLevel("level-7");
            const nextBtn = document.querySelector('#level-7 .next-level-btn');
            if(nextBtn) nextBtn.style.display = 'inline-block';
        }
    } else {
        feedback.innerHTML = "Not quite. Think: Is this a one-time task or a permanent behavior/style?";
        feedback.className = "feedback-text error";
    }
}

// Level 8: Training Roles
// Level 9: Training Roles (was Level 8)
function checkTrainingRoles(isCorrect) {
    const feedback = document.getElementById('roles-feedback');
    if(isCorrect) {
        feedback.innerHTML = "Perfect! The triplet of System, User, and Assistant is the foundation of conversational training.";
        feedback.className = "feedback-text success";
        addXP(20);
        // No unlockNextLevel needed here as it's a direct button call, but let's show the proceed button
        const nextBtn = document.querySelector('#level-9 .next-level-btn');
        if(nextBtn) nextBtn.style.display = 'inline-block';
    } else {
        feedback.innerHTML = "Almost. Every training example needs to define the role, the input, and the expected output.";
        feedback.className = "feedback-text error";
    }
}

// Level 10: LoRA Check
function checkLoRA(isCorrect, element) {
    const feedback = document.getElementById('lora-feedback');
    const options = element.closest('.quiz-options').querySelectorAll('.quiz-item');
    options.forEach(opt => opt.classList.remove('correct', 'incorrect'));

    if(isCorrect) {
        element.classList.add('correct');
        feedback.innerHTML = "Exactly! LoRA is the ultimate memory-saving trick for fine-tuning on consumer hardware.";
        feedback.className = "feedback-text success";
        addXP(25);
        const nextBtn = document.querySelector('#level-10 .next-level-btn');
        if(nextBtn) nextBtn.style.display = 'inline-block';
    } else {
        element.classList.add('incorrect');
        feedback.innerHTML = "Not quite. Think about why we use 'adapters' instead of retraining the whole brain.";
        feedback.className = "feedback-text error";
    }
}

// Level 11: Final Q (was Level 10)
function checkFinalQ(isCorrect) {
    const feedback = document.getElementById('final-feedback');
    if(isCorrect) {
        feedback.innerHTML = "Correct! RAG is for facts and live data. Fine-Tuning is for behavior and style.";
        feedback.className = "feedback-text success";
        addXP(30);
        const gradBtn = document.querySelector('.complete-quest-btn');
        if(gradBtn) gradBtn.style.display = 'block';
    } else {
        feedback.innerHTML = "Think again: Does the model need to learn a *style* or look up *new facts*?";
        feedback.className = "feedback-text error";
    }
}
