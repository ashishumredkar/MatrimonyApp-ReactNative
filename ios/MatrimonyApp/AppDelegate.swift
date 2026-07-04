import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

// MARK: - AppDelegate

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  // Opaque overlay shown while the app is inactive to prevent OS-level screenshot
  // thumbnails (app switcher) from revealing personal profile data.
  private var privacyOverlay: UIView?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {

    // ── Security gate: refuse to run on jailbroken devices in Release builds. ──
    // Jailbroken devices can bypass sandbox, intercept network traffic, and dump
    // MMKV storage without needing root access on a stock device.
    #if !DEBUG
    if DeviceSecurity.isJailbroken() {
      DeviceSecurity.presentJailbreakAlert()
      return true // UIWindow is not set up; the app stays on the blank root view.
    }
    #endif

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "MatrimonyApp",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }

  // MARK: - Screenshot / screen-recording prevention

  /// Blur the UI when the app moves to the background so the OS app-switcher
  /// thumbnail cannot capture sensitive profile photos or personal data.
  func applicationWillResignActive(_ application: UIApplication) {
    showPrivacyOverlay()
  }

  func applicationDidBecomeActive(_ application: UIApplication) {
    removePrivacyOverlay()
  }

  // MARK: - Privacy overlay helpers

  private func showPrivacyOverlay() {
    guard let window = window, privacyOverlay == nil else { return }

    let overlay = UIView(frame: window.bounds)
    overlay.backgroundColor = UIColor.systemBackground
    overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]

    // Show the app icon in the centre so the switcher looks intentional, not broken.
    let iconView = UIImageView(image: UIImage(named: "AppIcon"))
    iconView.contentMode = .scaleAspectFit
    iconView.translatesAutoresizingMaskIntoConstraints = false
    overlay.addSubview(iconView)
    NSLayoutConstraint.activate([
      iconView.centerXAnchor.constraint(equalTo: overlay.centerXAnchor),
      iconView.centerYAnchor.constraint(equalTo: overlay.centerYAnchor),
      iconView.widthAnchor.constraint(equalToConstant: 80),
      iconView.heightAnchor.constraint(equalToConstant: 80),
    ])

    window.addSubview(overlay)
    privacyOverlay = overlay
  }

  private func removePrivacyOverlay() {
    privacyOverlay?.removeFromSuperview()
    privacyOverlay = nil
  }
}

// MARK: - ReactNativeDelegate

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}

// MARK: - DeviceSecurity

/// Heuristic jailbreak detection.
///
/// No single check is unbeatable, but layering multiple signals raises the cost
/// for an attacker significantly. Do NOT depend on this as the *only* security
/// control; treat it as defence-in-depth alongside certificate pinning, MMKV
/// encryption, and server-side authorisation.
enum DeviceSecurity {

  static func isJailbroken() -> Bool {
    return checkSuspiciousPaths()
      || checkSandboxWritePermission()
      || checkSuspiciousSchemes()
      || checkDyldImageNames()
      || checkForkAbility()
  }

  // 1. Check for files/directories that should only exist on jailbroken devices.
  private static func checkSuspiciousPaths() -> Bool {
    let paths = [
      "/Applications/Cydia.app",
      "/Applications/blackra1n.app",
      "/Applications/FakeCarrier.app",
      "/Applications/Icy.app",
      "/Applications/IntelliScreen.app",
      "/Applications/MxTube.app",
      "/Applications/RockApp.app",
      "/Applications/SBSettings.app",
      "/Applications/WinterBoard.app",
      "/Library/MobileSubstrate/MobileSubstrate.dylib",
      "/Library/MobileSubstrate/DynamicLibraries/Veency.plist",
      "/Library/MobileSubstrate/DynamicLibraries/LiveClock.plist",
      "/private/var/lib/apt",
      "/private/var/lib/cydia",
      "/private/var/mobile/Library/SBSettings/Themes",
      "/private/var/stash",
      "/private/var/tmp/cydia.log",
      "/System/Library/LaunchDaemons/com.ikey.bbot.plist",
      "/System/Library/LaunchDaemons/com.saurik.Cydia.Startup.plist",
      "/usr/bin/sshd",
      "/usr/libexec/sftp-server",
      "/usr/sbin/sshd",
      "/var/cache/apt",
      "/var/lib/apt",
      "/var/lib/cydia",
      "/bin/bash",
      "/bin/sh",
    ]
    return paths.contains { FileManager.default.fileExists(atPath: $0) }
  }

  // 2. Attempt to write outside the app sandbox. Stock devices forbid this.
  private static func checkSandboxWritePermission() -> Bool {
    let path = "/private/jailbreak_\(UUID().uuidString).txt"
    do {
      try "jailbreak_test".write(toFile: path, atomically: true, encoding: .utf8)
      try? FileManager.default.removeItem(atPath: path)
      return true
    } catch {
      return false
    }
  }

  // 3. Check for URL schemes that Cydia / jailbreak tools register.
  private static func checkSuspiciousSchemes() -> Bool {
    let schemes = ["cydia://", "sileo://", "zbra://", "filza://"]
    return schemes.contains {
      UIApplication.shared.canOpenURL(URL(string: $0)!)
    }
  }

  // 4. Look for known jailbreak dylibs loaded into this process.
  private static func checkDyldImageNames() -> Bool {
    let count = _dyld_image_count()
    let suspects = ["MobileSubstrate", "SSLKillSwitch", "substitute", "Cycript"]
    for i in 0..<count {
      if let name = _dyld_get_image_name(i) {
        let imageName = String(cString: name)
        if suspects.contains(where: { imageName.contains($0) }) { return true }
      }
    }
    return false
  }

  // 5. fork() is blocked on non-jailbroken devices.
  private static func checkForkAbility() -> Bool {
    let pid = fork()
    if pid >= 0 {
      if pid > 0 { kill(pid, SIGTERM) }
      return true
    }
    return false
  }

  // MARK: - Alert

  static func presentJailbreakAlert() {
    // Delay slightly so the UIWindow infrastructure is ready.
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
      guard let scene = UIApplication.shared.connectedScenes
        .compactMap({ $0 as? UIWindowScene }).first,
            let window = scene.windows.first
      else { return }

      let alert = UIAlertController(
        title: "Security Warning",
        message: "This device appears to be jailbroken. For the safety of your personal data this app cannot run on modified devices.",
        preferredStyle: .alert
      )
      // No "OK" button — the only option is to close the app.
      alert.addAction(UIAlertAction(title: "Close App", style: .destructive) { _ in
        exit(0)
      })
      window.rootViewController?.present(alert, animated: true)
    }
  }
}
