# Build System

Three Gruntfiles with shared configuration for the WebStatic build system.

## Gruntfile Overview

| Gruntfile | Purpose | Output |
|-----------|---------|--------|
| `Gruntfile.ts` | Core library | `dist/WebStatic.js` |
| `Gruntfile.app.ts` | Vendor libraries, SCSS | `vendor/*.amd.js`, CSS |
| `Gruntfile.polyfill.ts` | IE/legacy polyfills | `dist/WebStatic.polyfill.js` |

---

## Build Commands

```bash
# Navigate to js directory first
cd D:\TeamProjects\Teslasoft\webstatic\js

# Install dependencies (first time only)
npm install
bower install

# Main library build
grunt build              # Build WebStatic.js (jshint + concat + minify)

# App/vendor build
grunt --gruntfile Gruntfile.app.js build_dependencies
grunt --gruntfile Gruntfile.app.js build

# Polyfill build
grunt --gruntfile Gruntfile.polyfill.js polyfill
grunt --gruntfile Gruntfile.polyfill.js vendor
```

---

## Output Files

| File | Description |
|------|-------------|
| `js/dist/WebStatic.js` | Core library (jQuery plugins, animations) |
| `js/dist/WebStatic.min.js` | Minified core library |
| `js/dist/WebStatic.polyfill.js` | IE/legacy browser polyfills |
| `js/dist/WebStatic.polyfill.min.js` | Minified polyfills |
| `js/vendor/` | AMD-wrapped vendor libraries |

---

## Command Handler: `/webstatic build`

Execute the build workflow:
1. Navigate to `D:\TeamProjects\Teslasoft\webstatic\js`
2. Run `grunt build` for the core library
3. Report build success/failure and output file sizes

## Command Handler: `/webstatic build-all`

Execute full build workflow:
1. Navigate to `D:\TeamProjects\Teslasoft\webstatic\js`
2. Run `grunt build` (core library)
3. Run `grunt --gruntfile Gruntfile.app.js build_dependencies` (vendor)
4. Run `grunt --gruntfile Gruntfile.polyfill.js polyfill` (polyfills)
5. Report all build results

---

## Troubleshooting

### Bower Install Fails
- Check `bower.json` dependencies
- Some packages use git URLs that may need SSH keys

### Grunt Watch Hangs
- Check file permissions on `dist/` directory
- Ensure no other process is locking files

### TypeScript Errors
- Ensure typings are installed: `tsd install`
- Check `tsconfig.json` for path mappings