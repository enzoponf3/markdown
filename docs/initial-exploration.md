# **Development Proposal: Local-First Markdown Article Editor**

## **1. Project Overview**

The objective is to develop a browser-based application that allows users to create, edit, manage, and preview blog articles written in Markdown.

The application will provide a three-panel workspace:

1. **Asset Manager:** A file management area where users can drag and drop images, organize available assets, and reference them inside Markdown documents.
2. **Markdown Editor:** A text editor where users can write and edit articles using Markdown syntax.
3. **Document Preview:** A real-time rendering area that displays the article as it would appear when published.

The application will follow a **local-first architecture**, meaning all information will be stored locally in the user's browser.

There will be no backend, authentication system, or remote database in the initial version.

An important feature will be the ability to share articles through URLs containing the encoded Markdown content. Users will also be able to generate PDF documents containing the rendered text and images.

## **2. Technology Stack**

| Layer                | Technology               | Purpose                    |
| -------------------- | ------------------------ | -------------------------- |
| Frontend             | React                    | Component-based UI         |
| Build tool           | Vite                     | Development and bundling   |
| Language             | TypeScript               | Type safety                |
| Styling              | Tailwind CSS             | Responsive UI              |
| Testing              | Vitest                   | Application tests          |
| State management     | Zustand                  | Shared application state   |
| Code editor          | CodeMirror 6             | Markdown editing           |
| Local database       | IndexedDB                | Persistent browser storage |
| Database abstraction | Dexie.js                 | IndexedDB operations       |
| Drag & Drop          | React Dropzone           | Image uploads              |
| Markdown parser      | Remark                   | Markdown processing        |
| Markdown renderer    | React Markdown           | Preview generation         |
| Markdown extensions  | Remark GFM               | Tables, task lists, etc.   |
| HTML sanitization    | Rehype Sanitize          | Secure rendering           |
| PDF generation       | jsPDF or React PDF       | PDF document generation    |
| URL encoding         | Base64URL / URI encoding | Article sharing            |

## **3. Application Architecture**

The application will be organized into three main functional modules, coordinated through shared application state.

**React Application**

Vite · TypeScript · Tailwind CSS

**Assets**

Image manager

**Editor**

Markdown

**Preview**

Live rendering

**Zustand**

Shared application state

**Dexie.js / IndexedDB**

Articles · Images · Metadata · Preferences

**URL Sharing**

Encoded Markdown

**PDF Export**

Text and images

## **4. Core Functional Modules**

### **4.1 Asset Manager**

The Asset Manager will provide an interface for uploading and managing images associated with articles.

**Functional requirements:**

- Drag-and-drop image uploads.
- Support common image formats (PNG, JPG, JPEG, WebP, SVG, subject to validation).
- Display image thumbnails and filenames.
- Copy image references for Markdown usage.
- Delete previously uploaded assets.
- Persist image files locally using IndexedDB.

Each image will receive a unique UUID used to reference it inside Markdown documents.

### **4.2 Markdown Editor**

The Markdown Editor will provide a dedicated writing environment based on CodeMirror 6.

**Functional requirements:**

- Markdown syntax highlighting.
- Keyboard shortcuts.
- Line numbers.
- Automatic saving.
- Support for GitHub Flavored Markdown.
- Image reference insertion from the Asset Manager.
- Integration with URL-based article importing and sharing.

The original Markdown source will remain the primary representation of the article.

### **4.3 Document Preview**

The Document Preview will render Markdown into a formatted document.

**Functional requirements:**

- Real-time Markdown rendering.
- Headings, paragraphs, lists, blockquotes, and code blocks.
- Tables and task lists.
- Image rendering using locally stored assets.
- Consistent typography and document styling.
- Optional scroll synchronization.

The preview will receive Markdown content and an asset resolver as inputs.

## **5. Data Persistence and Image References**

All application information will be stored locally using IndexedDB, accessed through Dexie.js.

### **Proposed database structure**

**Articles**

| Field     | Type   | Description        |
| --------- | ------ | ------------------ |
| id        | UUID   | Article identifier |
| title     | String | Article title      |
| content   | String | Markdown source    |
| createdAt | Date   | Creation date      |
| updatedAt | Date   | Last modification  |

**Assets**

| Field     | Type   | Description       |
| --------- | ------ | ----------------- |
| id        | UUID   | Asset identifier  |
| name      | String | Original filename |
| mimeType  | String | Image format      |
| size      | Number | File size         |
| blob      | Blob   | Actual image data |
| createdAt | Date   | Upload date       |

### **Image reference implementation**

Images will not be embedded directly into Markdown as Base64 strings.

Instead, custom asset references will be used:

```
# My Blog Article

This is an example article.

![Article image](asset:550e8400-e29b-41d4-a716-446655440000)
```

The preview will resolve these references by retrieving the corresponding image from IndexedDB.

**Important limitation:** Image references are local to the browser and are not portable through a shared URL. The URL-sharing mechanism will transport Markdown text only, not image files.

## **6. Article Import and Export: URL-Based Sharing**

Preferred sharing mechanism

The primary method for sharing articles will be through URLs containing the encoded Markdown source.

Instead of exporting Markdown files or ZIP archives, users will be able to generate a URL, copy it, and share it with another person.

### **6.1 URL generation**

The application will:

1. Retrieve the article's Markdown source.
2. Encode the content using a URL-safe encoding format.
3. Append the encoded content to the application's URL.
4. Provide a copy-to-clipboard action.

Example URL structure:

```
https://my-markdown-app.com/?content=ENCODED_MARKDOWN
```

For longer articles, I recommend using a URL fragment instead:

```
https://my-markdown-app.com/#content=ENCODED_MARKDOWN
```

Using the fragment has an advantage: content after `#` is not sent to the web server in normal HTTP requests.

For encoding, use UTF-8 followed by Base64URL encoding, ensuring compatibility with Unicode characters, accents, and special Markdown syntax.

### **6.2 URL importing**

When a user opens a shared URL, the application will:

1. Detect the encoded Markdown content.
2. Decode the URL parameter.
3. Populate the Markdown editor.
4. Render the document preview.
5. Allow the user to edit and save the imported article locally.

This means users can share an article without requiring an account, backend, or database synchronization.

### **6.3 Important URL considerations**

There are some technical limitations worth addressing:

- URLs have practical length limits that vary between browsers, servers, and applications.
- Large articles may exceed the limits of certain messaging platforms or URL-sharing services.
- URL encoding does not provide encryption or privacy.
- Shared content can be visible to anyone who obtains the link.
- URL parameters may be stored in browser history; fragments reduce some server-side exposure but are not a security mechanism.

I recommend implementing a maximum supported URL size and displaying a warning when an article exceeds it.

For large documents, PDF export can be offered as an alternative.

## **7. PDF Generation**

Alternative export mechanism

The application will also provide the option to generate a PDF containing the rendered article and its images.

Unlike URL sharing, PDF export will include the actual images, making the document portable and independent of the original browser storage.

**Functional requirements:**

- Export the rendered document as PDF.
- Include locally stored images.
- Preserve headings, paragraphs, lists, and tables where supported.
- Support multiple pages.
- Maintain document formatting.
- Allow users to download the generated PDF.

The PDF generator should consume the rendered document and resolve all local image references before creating the file.

A practical implementation could use `html2pdf.js` or a dedicated PDF generation solution. The choice should be validated against pagination, image quality, and support for the Markdown elements used in the application.

## **8. Project Structure**

```
src/
├── app/
│   ├── App.tsx
│   └── main.tsx
│
├── components/
│   ├── workspace/
│   │   ├── Workspace.tsx
│   │   └── Toolbar.tsx
│   │
│   ├── assets/
│   │   ├── AssetManager.tsx
│   │   ├── AssetUploader.tsx
│   │   └── AssetItem.tsx
│   │
│   ├── editor/
│   │   └── MarkdownEditor.tsx
│   │
│   ├── preview/
│   │   ├── DocumentPreview.tsx
│   │   └── MarkdownRenderer.tsx
│   │
│   └── export/
│       ├── ShareLinkButton.tsx
│       └── ExportPDFButton.tsx
│
├── db/
│   ├── database.ts
│   ├── articles.ts
│   └── assets.ts
│
├── store/
│   └── workspace-store.ts
│
├── hooks/
│   ├── useAutosave.ts
│   └── useAssetUrl.ts
│
├── services/
│   ├── markdown.service.ts
│   ├── asset.service.ts
│   ├── url-sharing.service.ts
│   └── pdf-export.service.ts
│
├── types/
│   ├── article.ts
│   └── asset.ts
│
└── styles/
    └── globals.css
```

## **9. Development Phases**

1. **Phase 1 — Application foundation**
   - Initialize React, Vite, and TypeScript.
   - Configure Tailwind CSS.
   - Establish the three-panel workspace.
   - Configure Zustand.
2. **Phase 2 — Asset management**
   - Implement drag-and-drop uploads.
   - Create the IndexedDB database.
   - Store images as Blobs.
   - Implement asset references and deletion.
3. **Phase 3 — Markdown editor**
   - Integrate CodeMirror 6.
   - Configure Markdown syntax highlighting.
   - Implement editing and image insertion.
   - Implement autosave.
4. **Phase 4 — Document preview**
   - Integrate React Markdown.
   - Configure Remark GFM.
   - Implement HTML sanitization.
   - Resolve local image references.
   - Synchronize editor and preview.
5. **Phase 5 — URL sharing**
   - Implement UTF-8 and Base64URL encoding.
   - Generate shareable URLs.
   - Implement URL decoding and article importing.
   - Add URL size validation.
   - Test Unicode and special Markdown characters.
6. **Phase 6 — PDF generation**
   - Implement PDF generation.
   - Resolve local image assets.
   - Handle pagination and formatting.
   - Provide PDF download functionality.
7. **Phase 7 — Finalization**
   - Test local persistence.
   - Test article recovery.
   - Test URL sharing across browsers.
   - Validate PDF output.
   - Improve error handling and user feedback.

## **10. MVP Scope**

| Feature                    | Priority     |
| -------------------------- | ------------ |
| Three-panel workspace      | Essential    |
| Image drag and drop        | Essential    |
| Local image persistence    | Essential    |
| Markdown editing           | Essential    |
| Live preview               | Essential    |
| Local image references     | Essential    |
| Automatic saving           | Essential    |
| Multiple articles          | Essential    |
| Generate shareable URL     | Essential    |
| Import article from URL    | Essential    |
| PDF generation with images | Essential    |
| Cloud synchronization      | Future       |
| User authentication        | Not required |
| Direct blog publishing     | Future       |

## **11. Final Architecture Recommendation**

# **React + Vite + TypeScript**

Local-first Markdown authoring and preview application

**Application layer**

- React
- TypeScript
- Tailwind CSS
- Zustand

  **Content layer**
- CodeMirror 6
- React Markdown
- Remark GFM
- Rehype Sanitize

  **Persistence layer**
- Dexie.js
- IndexedDB

  **Export and sharing layer**
- Base64URL-encoded Markdown URLs
- PDF generation with embedded images

The main architectural principle is to keep Markdown as the central source of truth, images as independent local assets, and sharing as a lightweight URL-based operation.

This provides two complementary ways to distribute content:

- **Share URL:** Lightweight, immediate, and preferred for sharing and importing Markdown text. Images remain local and are not included.
- **Export PDF:** A self-contained document containing both text and images, suitable for distribution and offline reading.


