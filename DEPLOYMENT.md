# Deployment Guide

## Publishing to npm

### Prerequisites

1. **npm account**: Create one at https://www.npmjs.com/signup
2. **Git repository**: Initialize and push to GitHub
3. **Update package.json**: Replace placeholder values with your actual information

### Step 1: Prepare Repository

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial release: Ultra-low token MCP change risk assessor"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/mcp-change-risk-assessor.git
git branch -M main
git push -u origin main
```

### Step 2: Update package.json

Replace these placeholders in `package.json`:
- `"repository.url"`: Your actual GitHub repository URL
- `"bugs.url"`: Your GitHub issues URL
- `"homepage"`: Your GitHub README URL
- `"author"`: Your name or organization

### Step 3: Login to npm

```bash
npm login
```

Enter your npm credentials when prompted.

### Step 4: Publish

```bash
# Dry run to check what will be published
npm publish --dry-run

# Publish to npm
npm publish
```

### Step 5: Verify Publication

Visit: https://www.npmjs.com/package/mcp-change-risk-assessor

## Installation for Users

Once published, users can install globally:

```bash
npm install -g mcp-change-risk-assessor
```

Or use npx directly:

```bash
npx mcp-change-risk-assessor
```

## MCP Configuration

Users add to their MCP client config:

```json
{
  "mcpServers": {
    "change-risk-assessor": {
      "command": "npx",
      "args": ["-y", "mcp-change-risk-assessor"]
    }
  }
}
```

Or if installed globally:

```json
{
  "mcpServers": {
    "change-risk-assessor": {
      "command": "mcp-change-risk-assessor"
    }
  }
}
```

## Updating

### Patch Release (bug fixes)

```bash
npm version patch
git push && git push --tags
npm publish
```

### Minor Release (new features, backward compatible)

```bash
npm version minor
git push && git push --tags
npm publish
```

### Major Release (breaking changes)

```bash
npm version major
git push && git push --tags
npm publish
```

## Distribution Channels

### npm Registry (Primary)
- Global distribution
- Version management
- Dependency resolution

### GitHub Releases
- Create releases for major versions
- Include changelog
- Attach compiled assets if needed

### MCP Server Registry
- Submit to official MCP server directory
- Follow submission guidelines at https://modelcontextprotocol.io

## Monitoring

After publication, monitor:
- npm download statistics
- GitHub issues and pull requests
- User feedback and bug reports

## Support

Provide support through:
- GitHub Issues
- README documentation
- Example configurations
- Troubleshooting guide
