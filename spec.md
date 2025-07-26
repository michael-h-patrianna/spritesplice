# Product Requirements Document (PRD)

**Product Name:** SpriteSlice Pro (working title)  
**Owner:** Michael Haufschild  
**Date:** 2025-07-26

## 1. Overview

### 1.1. Purpose

SpriteSlice Pro is a cross-platform desktop application (starting with macOS) built on Electron + React that allows users to easily slice sprite sheets (spritemaps) into individual image files. It supports equal grid slicing as well as auto-detection of irregular sprites using advanced algorithms. The app is aimed at game developers, artists, and UI designers who need a fast, modern, and user-friendly tool to process sprite sheets.

### 1.2. Goals

- Intuitive workflow: Upload → Configure grid/detection → Preview → Export.
- Flexible output: Support multiple formats (PNG, JPG, WebP) and export quality settings.
- Pro-level usability: Real-time previews, error detection, progress indicators, and modern UX/UI.
- Extensible architecture: Built to allow future features like animation preview, batch processing, and metadata export.

## 2. Key Features

### 2.1. Core Features

- **Upload spritemap:** Drag-and-drop or file picker.
- **Grid slicing:** Configure rows/columns or sprite width/height.
- **Real-time grid overlay and preview:** Dynamic update as user changes input.
- **Export:**
  - PNG or JPG (with adjustable quality).
  - Single ZIP file containing all slices.
  - Optional JSON metadata file with coordinates.

### 2.2. Advanced Features

- **Auto-detect irregular sprites:**
  - Transparency-based bounding box detection.
  - Edge-detection algorithm (OpenCV or custom).
  - Adjustable detection sensitivity.
- **Real-time sprite preview gallery:** Shows how slices will look.
- **Error handling:** Validate configurations (e.g., grid not dividing image evenly).

### 2.3. UX Features

- **Modern UI:** Dark theme, clean layout, and minimalistic design.
- **Progress bars:** For slicing/export operations with >100 sprites.
- **Undo/Redo:** For grid and detection settings.
- **Zoom/pan:** On the main canvas for detailed inspection.

## 3. User Stories & Acceptance Criteria

### 3.1. Uploading Spritemap

**As a user, I want to drag an image into the app or select it via a file picker.**

**Acceptance Criteria:**

- User can drag & drop or click "Upload".
- The uploaded image is displayed in the main preview area.
- If the file type is unsupported, display a descriptive error.

### 3.2. Configuring Slices (Grid)

**As a user, I want to input rows and columns to slice evenly.**

**Acceptance Criteria:**

- Inputs for rows and columns accept positive integers.
- Grid overlay updates live as values are changed.
- Warning if rows/columns don't divide the image dimensions evenly.

### 3.3. Auto-Detection of Sprites

**As a user, I want the app to automatically detect sprites when they are irregularly sized.**

**Acceptance Criteria:**

- "Auto-Detect" mode highlights sprite bounding boxes in the preview.
- A sensitivity slider adjusts detection accuracy.
- Preview updates instantly when sensitivity changes.
- Clear error message if detection fails or finds zero sprites.

### 3.4. Preview Slices

**As a user, I want to see thumbnails of the resulting sprites.**

**Acceptance Criteria:**

- A gallery panel displays all slices as preview thumbnails.
- Clicking a thumbnail opens a larger preview modal.

### 3.5. Export Sprites

**As a user, I want to export slices as a ZIP.**

**Acceptance Criteria:**

- User can select export format (PNG/JPG/WebP).
- For JPG, a quality slider (0-100) is available.
- ZIP contains all slices with a consistent naming scheme (sprite_01.png).
- Export folder and file name can be chosen.

### 3.6. Error Handling

**As a user, I want clear, actionable error messages.**

**Acceptance Criteria:**

- Errors are displayed in a toast/modal with an explanation (e.g., "Columns must be greater than 0").
- Prevent invalid operations.

## 4. Technical Requirements

### 4.1. Architecture

- **Frontend:** React + TailwindCSS (for component-driven, modern UI).
- **Backend:** Node.js (Electron main process).
- **Image Processing:** sharp library (cropping, JPG quality), JSZip for zipping.
- **Auto-Detection Algorithm:** Use Node bindings for OpenCV (e.g., opencv4nodejs) or custom alpha-channel bounding box detection.

### 4.2. Performance

- Must handle sprite sheets up to 10,000 x 10,000 px.
- Export operations must process up to 500 sprites within 10 seconds on modern hardware.

### 4.3. Error Management

- Validation for all input fields.
- Catch all runtime errors with user-friendly messages.

## 5. UI/UX Design Requirements

### 5.1. Visual Style

- Dark theme by default, minimal flat design.
- Primary color palette: charcoal gray background, neon accent colors (e.g., teal for highlights).
- Use of modern typography (e.g., Inter or Roboto).

### 5.2. Layout

- **Left pane:** Image with grid overlay, zoom/pan controls.
- **Right pane:** Configuration controls (rows, columns, detection mode, sliders).
- **Bottom bar:** Preview thumbnails with scroll.
- **Top bar:** Upload button, settings, and export button.

### 5.3. Interaction

- Real-time updates on any input change.
- Hover tooltips explaining controls.
- Smooth transitions for UI updates.

## 6. Future Roadmap (Not in MVP)

- Batch processing of multiple spritemaps.
- Sprite animation preview (cycling through slices).
- Metadata editing (rename sprites inline before export).
- CLI mode (for automated slicing via terminal).

## 7. Dependencies

- Electron (for cross-platform app).
- React & TailwindCSS (UI).
- sharp (image manipulation).
- JSZip (zip packaging).
- OpenCV (optional) for irregular sprite detection.
