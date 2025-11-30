# Image Assets Directory

This folder contains all image assets for the Istiqrar app.

## Folder Structure

```
images/
├── onboarding/     # Onboarding screen illustrations
├── auth/          # Authentication screen illustrations
├── icons/         # App icons and small graphics
└── illustrations/ # Other illustrations
```

## Adding New Images

1. Export from Figma at 2x resolution (e.g., 400×400px for a 200×200px design)
2. Save as PNG with transparency if needed
3. Use descriptive, lowercase names with hyphens (e.g., `onboarding-problem.png`)
4. Place in the appropriate folder
5. Update the corresponding code file to use the image

## Image Guidelines

- **Format:** PNG (with transparency) or SVG (for simple icons)
- **Resolution:** Export at 2x for standard, 3x for high-res displays
- **File Size:** Keep under 500KB per image
- **Optimization:** Use TinyPNG or similar tools to compress

## Current Status

- ⚠️ Most screens are using emoji placeholders
- 📝 See `ASSETS_GUIDE.md` in the root directory for detailed instructions

