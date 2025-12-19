// DOM Elements

const charval = document.getElementById("textarea");
let totalCount = document.getElementById("total-conter");
let remainingCount = document.getElementById("remaining-counter");
const checkBtn = document.getElementById("checkGrammar");
const suggestionsBox = document.getElementById("suggestions");

let userChar = 0;


// Character Counter

const updateCounter = () => {
  userChar = charval.value.length;
  totalCount.innerText = userChar;
  remainingCount.innerText = Math.max(0, 150 - userChar);
};
charval.addEventListener("input", updateCounter);

// Copy Text

const copyText = () => {
  charval.select();
  navigator.clipboard.writeText(charval.value);
  alert("Text copied!");
};


// Custom Grammar Rules

function applyCustomRules(text) {
  const suggestions = [];

  // Rule 1: Common greeting mistake
  if (text.toLowerCase().includes("hi how you are")) {
    suggestions.push({
      message: "Incorrect greeting sentence.",
      suggestion: "Use 'Hi, how are you?'"
    });
  }

  
  // Rule 2: 'i' lowercase
  const words = text.split(" ");
  words.forEach(word => {
    if (word === "i") {
      suggestions.push({
        message: "Personal pronoun 'I' should be capitalized.",
        suggestion: "Use 'I' instead of 'i'."
      });
    }
  });

  // Rule 3: Multiple punctuation marks
  if (text.match(/[!?]{2,}/)) {
    suggestions.push({
      message: "Too many punctuation marks at the end.",
      suggestion: "Use a single punctuation mark."
    });
  }

  // Rule 4: Missing subject
  if (text.toLowerCase().startsWith("is going")) {
    suggestions.push({
      message: "Sentence missing subject.",
      suggestion: "Add the subject at the beginning."
    });
  }
  

  // Rule 5: Repeated word
  const repeatedWord = text.match(/\b(\w+)\s+\1\b/i);
  if (repeatedWord) {
    suggestions.push({
      message: `Repeated word detected: '${repeatedWord[1]}'`,
      suggestion: "Remove the duplicate word."
    });
  }

  return suggestions;
}


// Show Suggestions

function showSuggestions(matches) {
  suggestionsBox.innerHTML = "";

  if (matches.length === 0) {
    suggestionsBox.innerHTML =
      "<p class='no-error'>No grammar issues found 🎉</p>";
    return;
  }

  matches.forEach(match => {
    const div = document.createElement("div");
    div.classList.add("suggestion");

 
    if (match.rule) {
      div.innerHTML = `
        <b>Type:</b> ${match.rule.issueType}<br>
        <b>Message:</b> ${match.message}<br>
        <b>Suggestions:</b> ${
          match.replacements.map(r => r.value).slice(0, 3).join(", ")
        }
      `;
    } else {
    
      div.innerHTML = `
        <b>Message:</b> ${match.message}<br>
        <b>Suggestion:</b> ${match.suggestion}
      `;
    }

    suggestionsBox.appendChild(div);
  });
}


// Grammar Check Button

checkBtn.addEventListener("click", async () => {
  const text = charval.value.trim();

  if (!text) {
    suggestionsBox.innerHTML = "<p>Please enter some text.</p>";
    return;
  }

  suggestionsBox.innerHTML = "<p>Checking grammar...</p>";

  // Custom rules first
  const customSuggestions = applyCustomRules(text);

  try {
    // API call
    const response = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        text: text,
        language: "en-US",
      }),
    });

    const data = await response.json();

    // Merge API + custom rules
    const allMatches = [...customSuggestions, ...data.matches];
    showSuggestions(allMatches);

  } catch (error) {
    suggestionsBox.innerHTML = "<p>Error checking grammar.</p>";
  }
});
