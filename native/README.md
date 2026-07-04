# MatrimonyNativeKit — New Architecture Turbo Module

`NativeMatrimonyKit` is a custom **Turbo Native Module** built for React Native's New Architecture. It exposes two platform capabilities to JavaScript through **JSI** (JavaScript Interface):

1. **Biometric authentication** — Face ID / Touch ID on iOS, BiometricPrompt on Android
2. **Image compression** — resize and JPEG-compress profile photos before upload

The module is app-local (not published as an npm package). Codegen runs during native builds and generates the JSI glue that connects TypeScript specs to native implementations.

## Architecture

```mermaid
flowchart LR
  JS["JavaScript\nsrc/native/matrimonyKit.ts"]
  Spec["Codegen spec\nspecs/NativeMatrimonyKit.ts"]
  Codegen["React Native Codegen"]
  JSI["JSI bindings\n(generated)"]
  Android["MatrimonyKitModule.kt"]
  iOS["RCTNativeMatrimonyKit.mm"]

  JS --> Spec
  Spec --> Codegen
  Codegen --> JSI
  JSI --> Android
  JSI --> iOS
```

### How the bridge works

| Layer | Role |
| --- | --- |
| **Spec** (`specs/NativeMatrimonyKit.ts`) | Typed contract consumed by Codegen. Must be prefixed with `Native`. |
| **Codegen** (`package.json → codegenConfig`) | Reads the spec and generates platform interfaces + JSI C++ bindings at build time. |
| **Native implementation** | Kotlin / Objective-C++ classes that implement the generated spec. |
| **JS wrapper** (`src/native/matrimonyKit.ts`) | App-facing API with defaults and typed helpers. |

With New Architecture enabled (`newArchEnabled=true`, `RCTNewArchEnabled=true`), JavaScript calls go **directly through JSI** to native code. There is no async bridge queue for Turbo Module method dispatch, which reduces overhead compared to the legacy architecture.

## File layout

```
myAwesomeApp/
├── specs/
│   └── NativeMatrimonyKit.ts          # Codegen input (TurboModule spec)
├── src/native/
│   ├── matrimonyKit.ts                # JS wrapper used by app code
│   └── index.ts
├── android/app/src/main/java/com/matrimonyapp/nativekit/
│   ├── MatrimonyKitModule.kt          # Android implementation
│   └── MatrimonyKitPackage.kt         # Package registration
├── ios/MatrimonyApp/NativeMatrimonyKit/
│   ├── RCTNativeMatrimonyKit.h
│   └── RCTNativeMatrimonyKit.mm       # iOS implementation (ObjC++)
└── package.json                       # codegenConfig block
```

## Codegen configuration

```json
"codegenConfig": {
  "name": "NativeMatrimonyKitSpec",
  "type": "modules",
  "jsSrcsDir": "specs",
  "android": {
    "javaPackageName": "com.matrimonyapp.nativekit"
  },
  "ios": {
    "modulesProvider": {
      "NativeMatrimonyKit": "RCTNativeMatrimonyKit"
    }
  }
}
```

- **`name`** — prefix for generated artifacts (`NativeMatrimonyKitSpec.java`, `NativeMatrimonyKitSpecJSI`, etc.)
- **`jsSrcsDir`** — directory containing `Native*.ts` spec files
- **`modulesProvider`** — maps the JS module name to the native class that implements it on iOS

Codegen runs automatically when you build Android (`./gradlew`) or install iOS pods (`pod install`).

## API

Import from the JS wrapper (recommended):

```typescript
import {
  authenticateWithBiometrics,
  compressImage,
  getBiometricAvailability,
} from '../native';

// Check hardware + enrollment
const availability = await getBiometricAvailability();
// { available: true, biometryType: 'faceId' | 'touchId' | 'biometric' | 'none' }

// Prompt user (requires NSFaceIDUsageDescription on iOS)
const auth = await authenticateWithBiometrics('Unlock your profile');
// { success: true, errorCode: null, errorMessage: null }

// Compress before upload (defaults: 1280×1280, quality 80)
const compressed = await compressImage({
  uri: 'file:///path/to/photo.jpg',
  maxWidth: 1024,
  quality: 75,
});
// { uri, width, height, sizeBytes }
```

You can also import the generated module directly:

```typescript
import NativeMatrimonyKit from '../../specs/NativeMatrimonyKit';
```

## Platform notes

### Biometrics

| Platform | API | Permission / plist |
| --- | --- | --- |
| iOS | `LocalAuthentication` (`LAContext`) | `NSFaceIDUsageDescription` in Info.plist (already present) |
| Android | `androidx.biometric.BiometricPrompt` | `USE_BIOMETRIC` in AndroidManifest.xml |

Authentication resolves with `{ success, errorCode, errorMessage }` rather than throwing, so callers can handle cancellation without try/catch.

### Image compression

| Platform | Behavior |
| --- | --- |
| iOS | Loads from `file://` path, scales with `UIGraphicsImageRenderer`, writes JPEG to temp directory |
| Android | Supports `file://` and `content://` URIs, uses `BitmapFactory` + `Bitmap.compress`, writes to app cache |

Output URIs are always `file://` paths suitable for upload libraries (e.g. Firebase Storage).

## Registration

**Android** — `MatrimonyKitPackage` is added manually in `MainApplication.kt` because this is an in-app module, not an autolinked npm package.

**iOS** — native sources are included in the Xcode project under `NativeMatrimonyKit/`. The `modulesProvider` entry in `codegenConfig` links the spec name to `RCTNativeMatrimonyKit`.

## Adding a new method

1. Add the method signature to `specs/NativeMatrimonyKit.ts` (Codegen-compatible types only).
2. Rebuild native projects so Codegen regenerates interfaces.
3. Implement the method in `MatrimonyKitModule.kt` and `RCTNativeMatrimonyKit.mm`.
4. Expose it through `src/native/matrimonyKit.ts`.

Supported Codegen types: `boolean`, `number`, `string`, `Object`, arrays, `Promise<T>`, and nullable variants. See the [React Native Codegen docs](https://reactnative.dev/docs/the-new-architecture/using-codegen).

## Build verification

```bash
# Android — triggers Codegen + compile
cd android && ./gradlew :app:generateCodegenArtifactsFromSchema

# iOS — regenerates pod codegen artifacts
cd ios && bundle exec pod install
```

Both platforms require **New Architecture enabled** (already configured in this project).
