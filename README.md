# ⚡ JobFill Extension

A Chrome extension to autofill job applications on Greenhouse, Ashby, Workday, iCIMS, Workable, ADP, and more.

---

## Project Structure

```
jobfill-extension/
├── manifest.json
├── assets/
│   └── icons/            # icon16.png, icon48.png, icon128.png (you supply these)
└── src/
    ├── popup/
    │   ├── popup.html    # Extension popup (appears when clicking the icon)
    │   ├── popup.css
    │   └── popup.js
    ├── dashboard/
    │   ├── dashboard.html  # Full-page profile editor (Options page)
    │   ├── dashboard.css
    │   └── dashboard.js
    ├── content/
    │   ├── content.js      # Injected into job application pages
    │   ├── content.css     # Highlight styles for filled fields
    │   └── sites/
    │       └── greenhouse.js   # Greenhouse-specific filler
    ├── background/
    │   └── background.js   # Service worker
    └── utils/
        ├── profile.js      # Profile schema + chrome.storage helpers
        ├── fieldMap.js     # Label → profile field mapping
        └── filler.js       # DOM writing (handles React synthetic events)
```

---

## Getting Started

### 1. Add Icons

Add three PNG icons to `assets/icons/`:
- `icon16.png`  (16×16)
- `icon48.png`  (48×48)
- `icon128.png` (128×128)

You can generate these from any logo image at https://www.favicon.cc or similar tools.

### 2. Load into Chrome (Developer Mode)

1. Open Chrome and go to `chrome://extensions`
2. Toggle **Developer mode** on (top-right)
3. Click **Load unpacked**
4. Select the `jobfill-extension/` folder
5. The extension icon appears in your toolbar

### 3. Set Up Your Profile

- Click the extension icon → **Edit Profile** (or right-click the icon → **Options**)
- Fill in your personal info, work history, education, skills, and EEO fields
- Click **Save Profile**

### 4. Autofill a Job Application

- Navigate to a Greenhouse job application (e.g. `boards.greenhouse.io/...`)
- Click the extension icon
- Click **Autofill Page**
- Filled fields glow green; unmatched fields glow amber

---

## Supported Sites

| Site       | Status        |
|------------|---------------|
| Greenhouse | ✅ Supported  |
| Ashby      | 🔜 Planned    |
| Lever      | 🔜 Planned    |
| Workable   | 🔜 Planned    |
| Workday    | 🔜 Planned    |
| iCIMS      | 🔜 Planned    |
| ADP        | 🔜 Planned    |

---

## Development Workflow

### Branching Strategy

```
main          → stable, tested code
dev           → active development
feature/xxx   → individual features
fix/xxx       → bug fixes
```

### Git Workflow

```bash
# Start a new feature
git checkout dev
git pull
git checkout -b feature/workday-support

# Make your changes, then:
git add .
git commit -m "feat: add Workday shadow DOM support"
git push origin feature/workday-support

# Merge to dev when ready
git checkout dev
git merge --no-ff feature/workday-support
```

### Commit Message Convention

| Prefix     | When to use                          |
|------------|--------------------------------------|
| `feat:`    | New feature or site support          |
| `fix:`     | Bug fix                              |
| `style:`   | CSS / UI changes only                |
| `refactor:`| Code cleanup, no behavior change     |
| `chore:`   | Build tools, dependencies, icons     |
| `docs:`    | README / comments                    |

### Reload After Changes

After editing any file, reload the extension:
1. Go to `chrome://extensions`
2. Click the **refresh icon** on the JobFill card
3. Refresh the job application page you're testing on

---

## Adding a New Site

1. Create `src/content/sites/<sitename>.js`
2. Export a `fill<SiteName>(profile)` function
3. Import and add a `case` in `src/content/content.js → handleAutofill()`
4. Add the domain to `manifest.json → host_permissions` and `content_scripts.matches`
5. Add it to `SUPPORTED_SITES` in `src/popup/popup.js`

---

## Roadmap

- [ ] Workday (shadow DOM traversal)
- [ ] Ashby / Lever (React event handling)
- [ ] Resume PDF upload detection
- [ ] AI-powered answer generation for open-text questions (Claude API)
- [ ] Auto-detect and fill on page load toggle
- [ ] Application tracker (log where you applied)
