# Jeopardy Arena — GitHub Workflow

## Pushing to GitHub

### 1. Initialize Git
```bash
git init
git add .
git commit -m "Initial commit - Jeopardy Arena"
```

### 2. Connect Remote Repository
```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jeopardy-arena.git
git push -u origin main
```

### 3. Feature Branch Workflow
```bash
git checkout -b feature/projector-mode
git add .
git commit -m "feat: enhance projector mode"
git push -u origin feature/projector-mode
```
