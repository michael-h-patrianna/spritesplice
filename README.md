# SpriteSlice Pro

A professional-grade desktop application for slicing sprite sheets into individual sprites. Built with Electron, React, and TypeScript.

## Features

- 🎯 **Automatic Sprite Detection**: Uses connected component analysis to automatically detect individual sprites
- 🖼️ **Multiple Format Support**: Import PNG, JPG, WebP, GIF, BMP, and TIFF files
- 📦 **Batch Export**: Export all sprites at once in PNG, JPG, or WebP format
- 🎚️ **Adjustable Sensitivity**: Fine-tune sprite detection for different types of sprite sheets
- 🎨 **Quality Control**: Adjust export quality for JPG and WebP formats
- 💻 **Cross-Platform**: Works on Windows, macOS, and Linux

## Installation

### Prerequisites

- Node.js 18.x or later
- npm 9.x or later

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/spriteslice.git
   cd spriteslice
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

### Building for Production

Build the application for your platform:
```bash
npm run build
```

## Usage

1. **Launch the App**: Start SpriteSlice Pro from your applications menu or run `npm run dev` in development mode.

2. **Load a Sprite Sheet**:
   - Click the upload area or drag and drop a sprite sheet
   - Supported formats: PNG, JPG, WebP, GIF, BMP, TIFF
   - Maximum file size: 50MB

3. **Detect Sprites**:
   - The app automatically detects sprites using connected component analysis
   - Adjust the sensitivity slider if needed:
     - Higher values (up to 20) detect fainter sprites
     - Lower values (down to 1) require more opaque sprites

4. **Export Sprites**:
   - Choose your export format (PNG, JPG, or WebP)
   - Adjust quality settings for JPG/WebP
   - Click "Export Sprites" to save all sprites as a ZIP file

## Development

### Project Structure

```
SpriteSlice/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.ts     # Main entry point
│   │   └── preload.ts  # Preload script
│   ├── renderer/       # React renderer process
│   │   ├── components/ # React components
│   │   └── types/     # TypeScript types
│   └── utils/         # Shared utilities
├── public/            # Static assets
└── dist/             # Build output
```

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run lint`: Run ESLint
- `npm run format`: Format code with Prettier
- `npm test`: Run tests (when implemented)

### Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests and linting: `npm run lint`
5. Commit your changes: `git commit -m 'Add my feature'`
6. Push to the branch: `git push origin feature/my-feature`
7. Submit a pull request

## Technical Details

### Sprite Detection Algorithm

The app uses connected component analysis to detect sprites:

1. **Threshold**: Convert the image to binary based on alpha channel
2. **Connected Components**: Find connected regions of non-transparent pixels
3. **Filtering**: Remove components that are too small
4. **Refinement**: Calculate tight bounding boxes around each sprite

### Export Process

1. **Preprocessing**: Each sprite is extracted from the original image
2. **Format Conversion**: Sprites are converted to the chosen format
3. **Quality Control**: JPG/WebP quality settings are applied
4. **Packaging**: All sprites are bundled into a ZIP file

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Electron](https://www.electronjs.org/) - Cross-platform desktop apps
- [React](https://reactjs.org/) - UI framework
- [Sharp](https://sharp.pixelplumbing.com/) - Image processing
- [TypeScript](https://www.typescriptlang.org/) - Type safety
